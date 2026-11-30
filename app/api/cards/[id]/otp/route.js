// app/api/cards/[id]/otp/route.js
import { NextResponse } from "next/server";
import { getWorkerCard, genId } from "../../../../../lib/store.js";
import { normalizePhone } from "../../../../../lib/validate.js";
import { OTP_LENGTH, OTP_TTL_SECONDS } from "../../../../../lib/config.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// In-memory OTP store (strictly for employer references — never for card deletion)
if (!globalThis.__otpStore) globalThis.__otpStore = new Map();

function generateCode() {
  let code = "";
  for (let i = 0; i < OTP_LENGTH; i++) {
    code += Math.floor(Math.random() * 10);
  }
  return code;
}

export async function POST(request, { params }) {
  const { id } = await params;

  try {
    const body = await request.json();
    const phone = normalizePhone(body.phone);

    if (!phone) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: "phone must be 10 digits starting 6 to 9" },
        { status: 400 }
      );
    }

    const cardData = await getWorkerCard(id);
    if (!cardData || !cardData.card) {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
      );
    }

    // Block self-references immediately at OTP request stage
    const workerPhone = normalizePhone(cardData.card.phone);
    if (workerPhone && workerPhone === phone) {
      return NextResponse.json(
        { ok: false, error: "self_reference", message: "You cannot add a reference to your own card." },
        { status: 400 }
      );
    }

    const otpId = genId();
    const code = generateCode();

    globalThis.__otpStore.set(otpId, {
      otpId,
      cardId: id,
      phoneNormalised: phone,
      code,
      wrongCount: 0,
      expiresAt: Date.now() + OTP_TTL_SECONDS * 1000,
    });

    return NextResponse.json({
      ok: true,
      otpId,
      code,
      expiresInSeconds: OTP_TTL_SECONDS,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not generate OTP" },
      { status: 500 }
    );
  }
}
