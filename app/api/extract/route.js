// app/api/extract/route.js
import { NextResponse } from "next/server";
import { extract } from "../../../lib/providers/gemini.js";
import { extractHeuristic } from "../../../lib/extract-heuristic.js";
import { LOW_CONFIDENCE } from "../../../lib/config.js";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    const body = await request.json();
    const { transcript, languageCode } = body;

    if (!transcript || typeof transcript !== "string") {
      return NextResponse.json(
        { ok: false, error: "bad_request", message: "transcript is required" },
        { status: 400 }
      );
    }

    // Try Gemini first
    let result = await extract(transcript);
    let provider = "gemini";

    if (!result) {
      result = extractHeuristic(transcript);
      provider = "heuristic";
    }

    // Compute missing and lowConfidence
    const missing = [];
    const lowConfidence = [];
    for (const key of Object.keys(result.fields)) {
      if (result.fields[key] === null || result.fields[key] === undefined) {
        missing.push(key);
      } else if (result.confidence[key] < LOW_CONFIDENCE) {
        lowConfidence.push(key);
      }
    }

    return NextResponse.json({
      ok: true,
      provider,
      fields: result.fields,
      confidence: result.confidence,
      missing,
      lowConfidence,
    });
  } catch {
    // On any error, fall back to heuristic
    try {
      const body = await request.clone().json();
      const result = extractHeuristic(body.transcript || "");
      const missing = Object.keys(result.fields).filter(k => result.fields[k] === null);
      return NextResponse.json({
        ok: true, provider: "heuristic", fields: result.fields,
        confidence: result.confidence, missing, lowConfidence: [],
      });
    } catch {
      return NextResponse.json(
        { ok: false, error: "server_error", message: "Extraction failed" },
        { status: 500 }
      );
    }
  }
}
