// app/api/cards/[id]/otp/route.js
import { NextResponse } from "next/server";
import { readOnly, genId } from "../../../../../lib/store.js";
import { normalizePhone } from "../../../../../lib/validate.js";
import { OTP_LENGTH, OTP_TTL_SECONDS, OTP_MAX_WRONG } from "../../../../../lib/config.js";

export const dynamic = "force-dynamic";

// In-memory OTP store (prototype only — no persistence needed)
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

    const cardExists = readOnly((db) => !!db.cards[id]);
    if (!cardExists) {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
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
