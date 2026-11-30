// lib/providers/sarvam.js — Sarvam STT and TTS adapters

function isKeySet() {
  const key = process.env.SARVAM_API_KEY;
  return key && key !== "" && key !== "your_sarvam_key_here";
}

export async function stt({ blob, filename, languageCode }) {
  if (!isKeySet()) return { ok: false, error: "key_not_set" };

  const model = process.env.SARVAM_STT_MODEL || "saaras:v4";
  const key = process.env.SARVAM_API_KEY;

  // Sarvam strictly rejects MIME types with codec parameters like ';codecs=opus'.
  // Clean the MIME type to pure 'audio/webm', 'audio/mp4', 'audio/wav', etc.
  const rawType = (blob.type || "audio/webm").split(";")[0].trim().toLowerCase();
  const cleanType = rawType && rawType !== "application/octet-stream" ? rawType : "audio/webm";

  let cleanBlob = blob;
  try {
    const arrayBuffer = await blob.arrayBuffer();
    cleanBlob = new Blob([arrayBuffer], { type: cleanType });
  } catch {
    // If already a buffer or conversion fails, proceed with raw blob
  }

  const makeRequest = async () => {
    const form = new FormData();
    form.append("file", cleanBlob, filename || "audio.webm");
    form.append("model", model);
    form.append("mode", "codemix");
    form.append("language_code", languageCode || "unknown");

    const res = await fetch("https://api.sarvam.ai/speech-to-text", {
      method: "POST",
      headers: { "api-subscription-key": key },
      body: form,
      signal: AbortSignal.timeout(20000),
    });
    return res;
  };

  try {
    let res = await makeRequest();
    if (!res.ok && (res.status >= 500 || res.status === 429)) {
      await new Promise((r) => setTimeout(r, 500));
      res = await makeRequest();
    }
    if (!res.ok) return { ok: false, error: "provider_failed" };

    const json = await res.json();
    if (!json.transcript) return { ok: false, error: "provider_failed" };

    return {
      ok: true,
      transcript: json.transcript,
      languageCode: json.language_code || languageCode,
    };
  } catch {
    try {
      await new Promise((r) => setTimeout(r, 500));
      const res = await makeRequest();
      if (!res.ok) return { ok: false, error: "provider_failed" };
      const json = await res.json();
      if (!json.transcript) return { ok: false, error: "provider_failed" };
      return { ok: true, transcript: json.transcript, languageCode: json.language_code || languageCode };
    } catch {
      return { ok: false, error: "provider_failed" };
    }
  }
}

export async function tts({ text, languageCode }) {
  if (!isKeySet()) return { ok: false, error: "key_not_set" };

  const key = process.env.SARVAM_API_KEY;
  const model = process.env.SARVAM_TTS_MODEL || "bulbul:v3";
  const speaker = process.env.SARVAM_TTS_SPEAKER || "shubh";
  const truncated = String(text).slice(0, 1000);

  const makeRequest = async (langField) => {
    const body = {
      text: truncated,
      [langField]: languageCode || "hi-IN",
      speaker,
      model,
    };
    const res = await fetch("https://api.sarvam.ai/text-to-speech", {
      method: "POST",
      headers: {
        "api-subscription-key": key,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(15000),
    });
    return res;
  };

  try {
    let res = await makeRequest("target_language_code");
    if (res.status === 422) {
      res = await makeRequest("language_code");
    }
    if (!res.ok) return { ok: false, error: "provider_failed" };

    const json = await res.json();
    if (!json.audios || !json.audios.length) return { ok: false, error: "provider_failed" };

    return { ok: true, mime: "audio/wav", audioBase64: json.audios.join("") };
  } catch {
    return { ok: false, error: "provider_failed" };
  }
}
