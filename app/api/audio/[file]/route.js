// app/api/audio/[file]/route.js
import { NextResponse } from "next/server";
import { existsSync, readFileSync } from "node:fs";
import { audioPath } from "../../../../lib/store.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_MAP = {
  webm: "audio/webm",
  mp4: "audio/mp4",
  ogg: "audio/ogg",
  wav: "audio/wav",
};

export async function GET(request, { params }) {
  const { file } = await params;

  // Validate filename
  if (!/^[a-z0-9]+\.(webm|mp4|ogg|wav)$/.test(file)) {
    return NextResponse.json(
      { ok: false, error: "bad_request", message: "Invalid filename" },
      { status: 400 }
    );
  }

  const fp = audioPath(file);
  if (!existsSync(fp)) {
    return NextResponse.json(
      { ok: false, error: "not_found", message: "Audio not found" },
      { status: 404 }
    );
  }

  const ext = file.split(".").pop();
  const contentType = MIME_MAP[ext] || "application/octet-stream";
  const data = readFileSync(fp);

  return new Response(data, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    },
  });
}
