# ThyWord — Tech Stack

> Placement: Project /docs/TECH_STACK.md
> All versions below were checked on 29 Nov 2026. Use these exact versions. Do not use `^` or `~` in `package.json`.

## 1. Versions
| Part | Exact version | How it was checked |
|---|---|---|
| Node.js | 26 (Active LTS, 26.13.1 at the time of writing) | endoflife.date and nodejs.org release table. Node 24 is the fallback LTS. |
| Next.js | 16.4.6 | `npm view next version` (latest tag). Requires Node 20.9 or newer. |
| React and React DOM | 19.3.1 | `npm view react version` |
| qrcode | 1.5.4 | `npm view qrcode version`. Pure JavaScript, no native build. |
| Docker base image | `node:26-alpine` (fallback `node:24-alpine`) | Tag naming follows the Node major. If the pull fails, change 26 to 24 in the Dockerfile. |
| Docker Compose file | No `version:` key (Compose Specification) | |
| Sarvam speech to text | Model `saaras:v4` (default, latest), mode `codemix` | Sarvam API reference |
| Sarvam text to speech | Model `bulbul:v3`, speaker `shubh` | Sarvam docs examples |
| Gemini | `gemini-3.5-flash-lite` (set by `GEMINI_MODEL`) | Gemini API model list. Gemini 2.5 models can return 404 for new projects, so do not use them. |

The exact dependency list is in `package.json` and `package-lock.json`: next, react, react-dom, qrcode. That is all. Language is plain JavaScript (no TypeScript), styling is plain CSS (no Tailwind), no database server, no ORM. These choices remove build failures. A new dependency needs a written reason in `CLAUDE.md`.

## 2. Cost policy
- Do not call OpenAI, Anthropic or OpenRouter. They cost more and add latency.
- Use Sarvam for Indian-language speech and Gemini (free tier or Flash-Lite pricing) for field extraction.
- Every paid or keyed provider is optional. With no keys the app uses browser speech and a rule-based extractor.
- Each demo run needs only a handful of API calls.

## 3. Architecture
```
Browser (Chrome, Android)                      Next.js server (Docker, port 3000)
-------------------------                      ----------------------------------
MediaRecorder  --audio-->   POST /api/stt  --> Sarvam STT (if key)      -> transcript
Web Speech API (no key)  -----------------------------------------------> transcript
transcript     ----------> POST /api/extract -> Gemini (if key) or local rules -> fields + confidence
fields         ----------> POST /api/tts  ---> Sarvam TTS (if key)  (else browser speechSynthesis)
fields         ----------> POST /api/cards --> data/db.json
audio + fields -----------> POST /api/cards/[id]/references --> data/db.json + data/audio/*.webm
```
Provider order:
| Job | 1st | 2nd | 3rd |
|---|---|---|---|
| Speech to text | Sarvam via `/api/stt` | Browser `SpeechRecognition` | Typed text box |
| Field extraction | Gemini via `/api/extract` | Local rule-based extractor | Ask for each field |
| Text to speech | Sarvam via `/api/tts` | Browser `speechSynthesis` | Text only with Replay |

## 4. Project layout
```
app/
  layout.js                  html shell, font <link>, metadata
  globals.css                all styling
  page.js                    worker flow (client component)
  c/[id]/page.js             card view (server component, dynamic)
  c/[id]/reference/page.js   employer flow (client component)
  api/config/route.js
  api/stt/route.js
  api/extract/route.js
  api/tts/route.js
  api/cards/route.js
  api/cards/[id]/route.js
  api/cards/[id]/otp/route.js
  api/cards/[id]/references/route.js
  api/audio/[file]/route.js
components/                  Recorder, LanguageTiles, ReadBack, FieldEditor, WorkCard, ReferenceList, ReferencePlayer, ProviderBanner
lib/
  config.js                  constants from docs/APP_FLOW.md section 2
  store.js                   JSON file store with atomic writes
  providers/sarvam.js        stt() and tts()
  providers/gemini.js        extract()
  extract-heuristic.js       rule-based extractor
  normalize.js               numbers, times, skills taxonomy
  validate.js                input validation
  i18n.js                    phrases and labels from docs/APP_FLOW.md section 6
  speech-browser.js          Web Speech API and speechSynthesis wrappers
  card-image.js              canvas PNG drawing
data/                        created at run time, git-ignored, Docker volume
```

## 5. Rules for Next.js 16.4.6 (all verified with a test build)
1. In pages and route handlers, `params` is a Promise: `const { id } = await params;`.
2. Every route handler and every page that reads `data/` or env vars at run time must export `export const dynamic = "force-dynamic";`.
3. Anything that uses hooks, `window`, `navigator`, `MediaRecorder` or `SpeechRecognition` is a client component and starts with `"use client";`.
4. Read environment variables only inside request handlers, never at module top level in a way that is inlined at build time. Never use `NEXT_PUBLIC_` variables. Use `/api/config` for values the browser needs.
5. Do not use `next/font/google`, remote images, or anything that needs the network during `next build`.
6. Do not add a custom webpack config. If the build fails, read the error and fix the code.
7. Upload endpoints read `await request.formData()`. Audio blobs are small (under 1 MB).
8. Import the QR library only inside a client component: `import QRCode from "qrcode"; QRCode.toDataURL(url, { width: 512, margin: 1 })`.
9. `npm start` is `next start -H 0.0.0.0 -p 3000` so Docker can reach it.

## 6. Environment variables
| Name | Default | Purpose |
|---|---|---|
| `SARVAM_API_KEY` | empty | Enables Sarvam speech to text and text to speech |
| `SARVAM_STT_MODEL` | `saaras:v4` | |
| `SARVAM_TTS_MODEL` | `bulbul:v3` | |
| `SARVAM_TTS_SPEAKER` | `shubh` | |
| `GEMINI_API_KEY` | empty | Enables Gemini field extraction |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | If it returns 404, try `gemini-3.8-flash` or look up current IDs in Google AI Studio |
| `PUBLIC_BASE_URL` | empty | Base address used inside QR codes. Empty means the browser's own origin |
| `DATA_DIR` | `./data` (`/app/data` in Docker) | Storage folder |

A key counts as set only if it is a non-empty string that is not `your_sarvam_key_here` or `your_gemini_key_here`.

## 7. Provider call details
### Sarvam speech to text
`POST https://api.sarvam.ai/speech-to-text`, header `api-subscription-key: <key>`, `multipart/form-data` with fields: `file` (the audio blob), `model` (`saaras:v4`), `mode` (`codemix`), `language_code` (`unknown` for auto-detect, or one of `hi-IN`, `te-IN`, `ta-IN`, `kn-IN`, `en-IN`). WebM, OGG, Opus, MP4 and WAV are accepted. The real-time endpoint accepts at most 30 seconds. Response JSON: `transcript`, `language_code`, `language_probability`. In `codemix` mode English words stay in English and Indian words stay in their own script, and numbers come back as digits. Timeout 20 seconds.
### Sarvam text to speech
`POST https://api.sarvam.ai/text-to-speech`, header `api-subscription-key`, JSON body `{ "text": "...", "target_language_code": "hi-IN", "speaker": "shubh", "model": "bulbul:v3" }`. The response has `audios`: an array of base64 WAV strings. Join them and decode. Maximum text 2,500 characters. If the response is 422, retry once with the field named `language_code` instead of `target_language_code` (the documentation shows both names). If it still fails, return `{ ok: false }` and let the browser speak.
### Gemini field extraction
`POST https://generativelanguage.googleapis.com/v1beta/models/{GEMINI_MODEL}:generateContent`, headers `x-goog-api-key: <key>` and `Content-Type: application/json`. Body: `{ "contents": [{ "role": "user", "parts": [{ "text": "<prompt>" }] }], "generationConfig": { "responseMimeType": "application/json", "temperature": 0 } }`. Read `candidates[0].content.parts[0].text`, strip any code fences, `JSON.parse`, then validate with `lib/validate.js`. Do not rely on a response schema field. The prompt in `skills/voice-profile-extraction/SKILL.md` states the shape. Timeout 12 seconds.

## 8. Browser APIs
- Recording: `navigator.mediaDevices.getUserMedia({ audio: true })` and `MediaRecorder`. Pick the first supported type from `audio/webm;codecs=opus`, `audio/webm`, `audio/mp4`. Level meter with an `AudioContext` and `AnalyserNode`.
- Recognition fallback: `window.SpeechRecognition || window.webkitSpeechRecognition`, `lang` from `{ hi: "hi-IN", te: "te-IN", ta: "ta-IN", kn: "kn-IN", en: "en-IN" }`. Browser recognition needs a language, so when the tiles are unselected use `hi-IN` and show "Pick your language for better results".
- Speaking: `speechSynthesis.speak(new SpeechSynthesisUtterance(text))` with `lang` set. If no matching voice exists, show the text and keep the Replay button.
- Microphone access needs HTTPS or `localhost`.

## 9. Docker
- `docker compose up --build` builds the image and starts it. Port 3000 shows the app. The named volume `thyword-data` keeps cards and audio across restarts.
- `npm ci` uses `package-lock.json`. If you ever change dependencies, run `npm install` once and commit the new lock file.
- Nothing in the build reads secrets.

## 10. Security and privacy
- Hash employer phones with SHA-256 and a random salt stored in `data/.salt` (created on first run). Never log phone numbers.
- `/api/audio/[file]` accepts only file names that match `^[a-z0-9]+\.(webm|mp4|ogg|wav)$`.
- Validate every input on the server. Limit uploads to 2 MB.
- The OTP is shown on screen on purpose. In production it would go by SMS.
- Provider keys are read only on the server and are never sent to the browser.

## 11. Production plan (for the pitch deck, not built now)
Supabase (Postgres and storage) instead of the JSON file, SMS OTP provider, Sarvam batch API for audio longer than 30 seconds, rate limiting, abuse reporting, and a worker-owned deletion flow.
