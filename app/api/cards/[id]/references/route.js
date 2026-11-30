// app/api/cards/[id]/references/route.js
import { NextResponse } from "next/server";
import {
  getWorkerCard,
  isReferenceDuplicate,
  hashEmployerPhone,
  saveReferenceAudioAndRecord,
} from "../../../../../lib/store.js";
import { normalizePhone, validateReference } from "../../../../../lib/validate.js";

export const runtime = "nodejs";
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
    const reviewerName = form.get("reviewerName");
    const ratingRaw = form.get("rating");
    const rating = ratingRaw !== null && ratingRaw !== "" ? Number(ratingRaw) : 5;

    // 1. Check card exists & retrieve worker details
    const cardData = await getWorkerCard(id);
    if (!cardData || !cardData.card) {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
      );
    }
    const worker = cardData.card;

    // 2. Normalize employer phone
    const normalizedEmployerPhone = normalizePhone(phone);
    if (!normalizedEmployerPhone) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: "phone must be 10 digits starting 6 to 9" },
        { status: 400 }
      );
    }

    // 3. Block self-references: employer phone cannot match worker phone
    const normalizedWorkerPhone = normalizePhone(worker.phone);
    if (normalizedWorkerPhone && normalizedWorkerPhone === normalizedEmployerPhone) {
      return NextResponse.json(
        { ok: false, error: "self_reference", message: "You cannot add a reference to your own card." },
        { status: 400 }
      );
    }

    // 4. Validate OTP session
    if (!globalThis.__otpStore) globalThis.__otpStore = new Map();
    const otp = globalThis.__otpStore.get(otpId);

    if (!otp || otp.cardId !== id) {
      return NextResponse.json(
        { ok: false, error: "otp_invalid", message: "Invalid OTP session" },
        { status: 400 }
      );
    }

    if (otp.phoneNormalised !== normalizedEmployerPhone) {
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

    // 5. Validate reference metadata fields
    const { valid, errors } = validateReference({
      reviewerName,
      employerLocality,
      rating,
      durationS,
      monthsWorked: monthsWorkedRaw,
    });
    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: errors.join("; ") },
        { status: 400 }
      );
    }

    // 6. Check audio attachment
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

    // 7. Block duplicate references via SHA-256 phone_hash
    const phoneHash = hashEmployerPhone(normalizedEmployerPhone);
    const isDuplicate = await isReferenceDuplicate(id, phoneHash);

    if (isDuplicate) {
      return NextResponse.json(
        {
          ok: false,
          error: "duplicate",
          message: "A reference from this phone number already exists.",
        },
        { status: 409 }
      );
    }

    // 8. Save audio and insert reference
    const saved = await saveReferenceAudioAndRecord({
      workerId: id,
      phoneHash,
      employerPhone: normalizedEmployerPhone,
      audioBytes,
      audioMime: audio.type || "audio/webm",
      transcript,
      languageCode,
      durationS,
      monthsWorked: monthsWorkedRaw,
      employerLocality,
      reviewerName,
      rating,
    });

    // Delete completed OTP session
    globalThis.__otpStore.delete(otpId);

    return NextResponse.json(
      { ok: true, referenceId: saved.referenceId, audioUrl: saved.audioUrl },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST references error]", err);
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not save reference" },
      { status: 500 }
    );
  }
}
