// app/api/cards/[id]/route.js
import { NextResponse } from "next/server";
import { readOnly, withDB, deleteCardFiles } from "../../../../lib/store.js";

export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  const { id } = await params;

  const result = readOnly((db) => {
    const card = db.cards[id];
    if (!card) return null;

    // Strip deleteToken
    const { deleteToken, ...safeCard } = card;

    // Gather references, strip phoneHash, newest first
    const refs = Object.values(db.references)
      .filter((r) => r.cardId === id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(({ phoneHash, ...rest }) => ({
        ...rest,
        audioUrl: `/api/audio/${rest.audioFile}`,
      }));

    return { card: safeCard, references: refs };
  });

  if (!result) {
    return NextResponse.json(
      { ok: false, error: "not_found", message: "Card not found" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, ...result });
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  const token = request.headers.get("x-delete-token");

  const result = await withDB((db) => {
    const card = db.cards[id];
    if (!card) return { error: "not_found" };
    if (!token || card.deleteToken !== token) return { error: "forbidden" };

    deleteCardFiles(id, db);
    return { ok: true };
  });

  if (result.error === "not_found") {
    return NextResponse.json({ ok: false, error: "not_found" }, { status: 404 });
  }
  if (result.error === "forbidden") {
    return NextResponse.json({ ok: false, error: "forbidden" }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
