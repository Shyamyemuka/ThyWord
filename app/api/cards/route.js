// app/api/cards/route.js
import { NextResponse } from "next/server";
import { genId, genOwnerToken, createWorkerCard } from "../../../lib/store.js";
import { validateCard } from "../../../lib/validate.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const { valid, errors, phone } = validateCard(body);

    if (!valid) {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: errors.join("; ") },
        { status: 400 }
      );
    }

    const id = genId();
    const ownerToken = genOwnerToken(); // 32 cryptographically random bytes (hex)

    const card = {
      id,
      name: body.name.trim(),
      skills: body.skills,
      experienceYears: body.experienceYears,
      area: body.area.trim(),
      availability: {
        days: body.availability.days || [],
        start: body.availability.start,
        end: body.availability.end,
      },
      pay: { amount: body.pay.amount, unit: body.pay.unit },
      phone,
      languageCode: body.languageCode,
      transcript: String(body.transcript || "").slice(0, 1000),
      createdAt: new Date().toISOString(),
    };

    // Stored via dual-mode storage adapter (hashes token with SHA-256 into owner_token_hash)
    await createWorkerCard(card, ownerToken);

    // Return the raw ownerToken ONCE in creation JSON alongside the created worker
    return NextResponse.json(
      {
        ok: true,
        id,
        ownerToken,
        deleteToken: ownerToken, // for backwards compatibility
        cardPath: `/c/${id}`,
        worker: {
          id: card.id,
          name: card.name,
          skills: card.skills,
          experienceYears: card.experienceYears,
          area: card.area,
          availability: card.availability,
          pay: card.pay,
          phone: card.phone,
          languageCode: card.languageCode,
          transcript: card.transcript,
          createdAt: card.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[POST /api/cards error]", err);
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not create card" },
      { status: 500 }
    );
  }
}
