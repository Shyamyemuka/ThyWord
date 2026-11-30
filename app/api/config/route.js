// app/api/config/route.js
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function isKeySet(name, placeholder) {
  const v = process.env[name];
  return !!(v && v !== "" && v !== placeholder);
}

export async function GET() {
  const rawBase = (process.env.PUBLIC_BASE_URL || "").trim();
  const publicBaseUrl = (rawBase && !rawBase.includes("localhost") && !rawBase.includes("127.0.0.1"))
    ? rawBase
    : "https://thyword-chi.vercel.app";

  return NextResponse.json({
    ok: true,
    publicBaseUrl,
    providers: {
      sarvam: isKeySet("SARVAM_API_KEY", "your_sarvam_key_here"),
      gemini: isKeySet("GEMINI_API_KEY", "your_gemini_key_here"),
    },
    limits: {
      maxIntroSeconds: 30,
      minVoicedSeconds: 3,
      maxReferenceSeconds: 20,
      minReferenceSeconds: 5,
    },
  });
}
