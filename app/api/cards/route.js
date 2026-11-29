// app/api/cards/route.js
import { NextResponse } from "next/server";
import { withDB, genId, genToken } from "../../../lib/store.js";
import { validateCard, normalizePhone } from "../../../lib/validate.js";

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
    const deleteToken = genToken();

    const card = {
      id,
      deleteToken,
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

    await withDB((db) => {
      db.cards[id] = card;
    });

    return NextResponse.json(
      { ok: true, id, deleteToken, cardPath: `/c/${id}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not create card" },
      { status: 500 }
    );
  }
}
