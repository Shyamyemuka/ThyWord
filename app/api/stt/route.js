// app/api/stt/route.js
import { NextResponse } from "next/server";
import { stt } from "../../../lib/providers/sarvam.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!file) {
      return NextResponse.json({ ok: false, error: "bad_request", message: "file is required" }, { status: 400 });
    }
    const languageCode = form.get("languageCode") || "unknown";

    const result = await stt({
      blob: file,
      filename: file.name || "audio.webm",
      languageCode,
    });

    if (!result.ok) {
      console.warn("[STT provider failed]", result.error);
      const status = result.error === "key_not_set" ? 501 : 502;
      return NextResponse.json({ ok: false, error: result.error }, { status });
    }

    return NextResponse.json({
      ok: true,
      provider: "sarvam",
      transcript: result.transcript,
      languageCode: result.languageCode,
    });
  } catch (err) {
    console.error("[STT route exception]", err);
    return NextResponse.json({ ok: false, error: "server_error", message: "Speech to text failed" }, { status: 500 });
  }
}
