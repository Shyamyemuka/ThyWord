// app/api/cards/[id]/references/route.js
import { NextResponse } from "next/server";
import { withDB, readOnly, genId, hashPhone, audioPath } from "../../../../../lib/store.js";
import { normalizePhone } from "../../../../../lib/validate.js";
import { validateReference } from "../../../../../lib/validate.js";
import { writeFileSync } from "node:fs";

export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
  const { id } = await params;

  try {
    const form = await request.formData();
    const audio = form.get("audio");
    const otpId = form.get("otpId");
    const code = form.get("code");
    const phone = form.get("phone");
    const transcript = form.get("transcript") || "";
    const languageCode = form.get("languageCode") || "hi-IN";
    const durationS = Number(form.get("durationS"));
    const monthsWorkedRaw = form.get("monthsWorked");
    const employerLocality = form.get("employerLocality");

    // Check card exists
    const cardExists = readOnly((db) => !!db.cards[id]);
    if (!cardExists) {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
      );
    }

    // Validate OTP
    if (!globalThis.__otpStore) globalThis.__otpStore = new Map();
    const otp = globalThis.__otpStore.get(otpId);

    if (!otp || otp.cardId !== id) {
      return NextResponse.json(
        { ok: false, error: "otp_invalid", message: "Invalid OTP session" },
        { status: 400 }
      );
    }

    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone || otp.phoneNormalised !== normalizedPhone) {
      return NextResponse.json(
        { ok: false, error: "otp_invalid", message: "Phone does not match OTP session" },
        { status: 400 }
      );
    }

    if (Date.now() > otp.expiresAt) {
      globalThis.__otpStore.delete(otpId);
      return NextResponse.json(
        { ok: false, error: "otp_invalid", message: "OTP expired" },
        { status: 400 }
      );
    }

    if (otp.wrongCount >= 3) {
      return NextResponse.json(
        { ok: false, error: "otp_locked", message: "Too many wrong tries" },
        { status: 429 }
      );
    }

    if (otp.code !== code) {
      otp.wrongCount++;
      if (otp.wrongCount >= 3) {
        return NextResponse.json(
          { ok: false, error: "otp_locked", message: "Too many wrong tries" },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { ok: false, error: "otp_invalid", message: "Wrong code" },
        { status: 400 }
      );
    }

    // Validate reference fields
    const { valid, errors } = validateReference({
      employerLocality,
      durationS,
      monthsWorked: monthsWorkedRaw,
    });
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: errors.join("; ") },
        { status: 400 }
      );
    }

    // Check audio
    if (!audio) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: "audio is required" },
        { status: 400 }
      );
    }

    const audioBytes = Buffer.from(await audio.arrayBuffer());
    if (audioBytes.length > 2 * 1024 * 1024) {
      return NextResponse.json(
        { ok: false, error: "too_large", message: "Audio must be under 2 MB" },
        { status: 413 }
      );
    }

    // Check duplicate phone hash
    const phoneH = hashPhone(id, normalizedPhone);
    const isDuplicate = readOnly((db) => {
      return Object.values(db.references).some(
        (r) => r.cardId === id && r.phoneHash === phoneH
      );
    });

    if (isDuplicate) {
      return NextResponse.json(
        { ok: false, error: "duplicate", message: "You have already added a reference for this worker" },
        { status: 409 }
      );
    }

    // Determine audio extension
    const mime = audio.type || "audio/webm";
    const extMap = { "audio/webm": "webm", "audio/mp4": "mp4", "audio/ogg": "ogg", "audio/wav": "wav" };
    const ext = extMap[mime.split(";")[0]] || "webm";

    const refId = genId();
    const audioFile = `${refId}.${ext}`;

    // Save audio
    writeFileSync(audioPath(audioFile), audioBytes);

    // Save reference
    const monthsWorked = monthsWorkedRaw != null && monthsWorkedRaw !== ""
      ? Number(monthsWorkedRaw) : null;

    await withDB((db) => {
      db.references[refId] = {
        id: refId,
        cardId: id,
        audioFile,
        transcript: String(transcript).slice(0, 1000),
        languageCode,
        durationS: Math.round(durationS),
        monthsWorked,
        employerLocality: String(employerLocality).trim(),
        phoneHash: phoneH,
        createdAt: new Date().toISOString(),
      };
    });

    // Delete OTP
    globalThis.__otpStore.delete(otpId);

    return NextResponse.json({ ok: true, referenceId: refId }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not save reference" },
      { status: 500 }
    );
  }
}
