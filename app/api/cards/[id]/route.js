// app/api/cards/[id]/route.js
import { NextResponse } from "next/server";
import { getWorkerCard, deleteWorkerCard } from "../../../../lib/store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const result = await getWorkerCard(id);

    if (!result) {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
      );
    }

    // Hashes are strictly stripped by getWorkerCard; safe to return
    return NextResponse.json({ ok: true, ...result });
  } catch (err) {
    console.error("[GET /api/cards/[id] error]", err);
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not fetch card" },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    // Strictly require x-owner-token header (also accepting x-delete-token for fallback)
    const token =
      request.headers.get("x-owner-token") || request.headers.get("x-delete-token");

    if (!token) {
      return NextResponse.json(
        { ok: false, error: "forbidden", message: "Missing owner token" },
        { status: 403 }
      );
    }

    const result = await deleteWorkerCard(id, token);

    if (result.error === "not_found") {
      return NextResponse.json(
        { ok: false, error: "not_found", message: "Card not found" },
        { status: 404 }
      );
    }
    if (result.error === "forbidden") {
      return NextResponse.json(
        { ok: false, error: "forbidden", message: "Invalid owner token" },
        { status: 403 }
      );
    }
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, error: "server_error", message: "Could not delete card" },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/cards/[id] error]", err);
    return NextResponse.json(
      { ok: false, error: "server_error", message: "Could not delete card" },
      { status: 500 }
    );
  }
}
