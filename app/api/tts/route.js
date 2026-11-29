// app/api/tts/route.js
import { NextResponse } from "next/server";
import { tts } from "../../../lib/providers/sarvam.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const { text, languageCode } = body;

    if (!text || typeof text !== "string") {
      return NextResponse.json({ ok: false, error: "bad_request", message: "text is required" }, { status: 400 });
    }

    const result = await tts({ text: text.slice(0, 1000), languageCode: languageCode || "hi-IN" });

    // Always 200 so the browser can fall back quietly
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ ok: false, error: "provider_failed" });
  }
}
