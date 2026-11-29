---
name: provider-adapters
description: Implement and wire the swappable speech and language providers (Sarvam speech to text and text to speech, Gemini extraction, browser speech fallbacks) with graceful fallback when API keys are missing. Use whenever the task touches /api/stt, /api/tts, /api/extract, lib/providers, environment variables, key-not-set behaviour, provider banner, or cost.
---

# Provider adapters

> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · Sarvam `saaras:v4` and `bulbul:v3` · Gemini `gemini-3.5-flash-lite`. No OpenAI, no Anthropic, no OpenRouter, ever (cost and latency).

## Principles
1. Every provider is optional. With no keys the app must still start and every route must answer without throwing.
2. Each provider is one small function in `lib/providers/`. Routes call the function and return the shapes in `docs/DATA_SCHEMA.md`.
3. Read keys inside the request handler with `process.env`, never at build time and never in client code.
4. A key is "set" only if non-empty and not equal to `your_sarvam_key_here` or `your_gemini_key_here`.
5. Use the global `fetch` and `FormData`/`Blob` in Node 26. No extra HTTP library. Use `AbortSignal.timeout(ms)` for timeouts.
6. Never log keys, transcripts or phone numbers.

## lib/providers/sarvam.js
`stt({ blob, filename, languageCode })`
- If no key: return `{ ok: false, error: "key_not_set" }`.
- `POST https://api.sarvam.ai/speech-to-text`, header `api-subscription-key`, form fields `file` (the blob with its filename), `model` = `SARVAM_STT_MODEL` or `saaras:v4`, `mode` = `codemix`, `language_code` = the given code or `unknown`.
- Timeout 20 seconds. On a network error or a 5xx or 429, retry once after 500 ms. On other failures return `{ ok: false, error: "provider_failed" }`.
- Success: read JSON, return `{ ok: true, transcript, languageCode: json.language_code || languageCode }`. If the transcript is empty, return `{ ok: false, error: "provider_failed" }`.
- The real-time endpoint accepts at most 30 seconds. The client caps recordings at 30 seconds.

`tts({ text, languageCode })`
- If no key: `{ ok: false, error: "key_not_set" }`.
- `POST https://api.sarvam.ai/text-to-speech`, header `api-subscription-key`, JSON `{ text, target_language_code: languageCode, speaker: SARVAM_TTS_SPEAKER || "shubh", model: SARVAM_TTS_MODEL || "bulbul:v3" }`. Text up to 1,000 characters here (provider limit is 2,500).
- If the status is 422, retry once with `language_code` instead of `target_language_code` (the documentation shows both).
- Success: `json.audios` is an array of base64 WAV strings. `audioBase64 = json.audios.join("")`. Return `{ ok: true, mime: "audio/wav", audioBase64 }`.
- Format amounts with commas above 4 digits ("10,000") before sending.

## lib/providers/gemini.js
`extract(transcript)`
- If no key: return null.
- `POST https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL || "gemini-3.5-flash-lite"}:generateContent`, headers `x-goog-api-key` and `Content-Type: application/json`.
- Body `{ contents: [{ role: "user", parts: [{ text: PROMPT }] }], generationConfig: { responseMimeType: "application/json", temperature: 0 } }` with the prompt from `skills/voice-profile-extraction/SKILL.md`.
- Timeout 12 seconds, no retry. Read `candidates[0].content.parts[0].text`, remove code fences, `JSON.parse`, validate shape. Any problem returns null and the route uses the heuristic.
- If the API answers 404 for the model, the route still falls back, and `/api/config` is unchanged. Document in README that `GEMINI_MODEL` can be changed.

## Routes
- `/api/stt`: parse `formData`, require `file`, call `sarvam.stt`. No key gives status 501 and `error: "key_not_set"`. Failures give 502.
- `/api/extract`: call `gemini.extract` if a key is set, else or on failure call `extractHeuristic`. Always 200.
- `/api/tts`: call `sarvam.tts`. Always status 200 with `ok` true or false so the browser can fall back quietly.
- `/api/config`: report which providers have keys (booleans only).

## Client fallbacks (`lib/speech-browser.js`)
- Recognition: `SpeechRecognition || webkitSpeechRecognition`, language from the tile (default `hi-IN`), `interimResults` true, `maxAlternatives` 1. Ends after 30 seconds or on silence.
- Speaking: `speechSynthesis`, pick a voice whose `lang` starts with the language prefix; if none, show text and keep Replay.
- Playing Sarvam audio: `new Audio("data:audio/wav;base64," + audioBase64).play()`. Browsers need a user tap first, so only autoplay after the mic or Yes button was pressed. Always show the text.

## Provider banner (component)
Reads `/api/config` and shows two small chips: "Speech: Sarvam" or "Speech: browser (Sarvam key not set)", and "Fields: Gemini" or "Fields: rules (Gemini key not set)".

## Checks
- With no keys: `/api/stt` is 501, `/api/extract` is 200 with `provider: "heuristic"`, `/api/tts` is `{ ok:false }`.
- With keys: provider chips switch, and a spoken Hindi sample returns a transcript.
