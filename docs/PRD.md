# ThyWord — Product Requirements Document (Round 2 prototype)

> Placement: Project /docs/PRD.md
> Stack verified 29 Nov 2026: Node.js 26 LTS (26.13.1) · Next.js 16.4.6 · React and React DOM 19.3.1 · qrcode 1.5.4 · Sarvam `saaras:v4` (speech to text) and `bulbul:v3` (text to speech) · Gemini `gemini-3.5-flash-lite` (field extraction)

## 1. One-line summary
ThyWord is a voice-first tool. A worker speaks for up to 30 seconds in their own language and gets a bilingual work card with a QR code. Past employers add short spoken references that stay attached to the worker's card. It is a tool, not an agent: no chat, no booking, no commissions.

## 2. Problem
Independent local workers (home cooks, drivers, tailors, domestic helpers) find work mostly through word of mouth. Their reputation lives in former employers' heads and is locked inside any booking app they leave. New families usually receive only a phone number. Many workers cannot write an English profile, but they can describe their work clearly by voice.

## 3. Users
| User | Need | Languages | Device |
|---|---|---|---|
| Worker | Show skills, timings, area and pay without typing | Hindi, Telugu, Tamil, Kannada, mixed with English words | Budget Android phone, noisy places |
| Past employer | Vouch for a worker in seconds | Same | Phone |
| New family | See a worker's details at a glance and hear a real neighbour | Any | Phone, opened from a WhatsApp link |

Scale (for the pitch deck): India's e-Shram portal lists 31.89 crore registered unorganised workers (August 2026), including about 2.89 crore under Domestic and Household Workers (March 2025, self-declared).

## 4. Prototype goal
One core flow works end to end, by voice, and starts from a clean `docker compose up` with no secret keys:
speak intro -> transcript -> extracted fields -> spoken read-back and confirmation -> bilingual card with QR and PNG -> employer records a spoken reference -> reference appears on the card -> a family views and plays it.

## 5. Scope
### P0 (must work in the demo video)
| ID | Requirement |
|---|---|
| FR-01 | Home screen shows a large mic button, four optional language tiles (हिंदी, తెలుగు, தமிழ், ಕನ್ನಡ) and a banner showing which voice services are active. |
| FR-02 | Worker records up to 30 seconds. Recording stops on tap or after 3 seconds of silence. A live level meter is shown. |
| FR-03 | The recording is transcribed. Order of providers: Sarvam (if key set), browser speech recognition, typed text. |
| FR-04 | The transcript becomes structured fields (name, skills, experience, area, availability, pay, phone). Order of providers: Gemini (if key set), local rule-based extractor. |
| FR-05 | Every field has a confidence from 0 to 1. Fields below 0.6, or missing, are asked about one at a time. |
| FR-06 | The app reads the fields back (spoken and shown) and asks "Is this right?". The worker answers by tapping Yes or No, or by voice. |
| FR-07 | The worker can correct one field by voice or by tapping it. |
| FR-08 | The app creates a bilingual card (English plus the worker's language) with a QR code, a downloadable PNG, and a Share on WhatsApp button. |
| FR-09 | A card page `/c/[id]` shows the card, the "Phone verified" references with audio playback and an English transcript, and Call and WhatsApp buttons. |
| FR-10 | An employer opens `/c/[id]/reference`, enters a phone number and the on-screen OTP, records 5 to 20 seconds, reviews the transcript, and confirms. |
| FR-11 | The employer phone is stored only as a salted hash, never shown, and one reference per phone per card is allowed. |
| FR-12 | The app starts and shows the home screen with no keys and no `.env` file. Features that need a key degrade as in section 6. |

### P1 (build if P0 is done)
| ID | Requirement |
|---|---|
| FR-13 | Voice answers to the read-back ("haan", "yes", "avunu", "nahi", "kaadu" and so on). |
| FR-14 | Three sample buttons run sample transcripts through the full pipeline (clean Hindi-English, Telugu-English, noisy with missing fields). |
| FR-15 | The worker can delete their own card (delete token kept in the browser). |
| FR-16 | Spoken prompts use the worker's language through Sarvam text to speech, with browser speech synthesis as fallback. |

### P2 (only if time remains)
Offline queue for the reference upload, mic-blocked icon guide, replay buttons on every spoken message, Android install prompt.

### Out of scope
Accounts and logins, payments, bookings, chat, ratings, real SMS OTP, background checks, admin screens, multi-card-per-person, languages beyond the four plus English.

## 6. Behaviour without keys
| Missing | What happens |
|---|---|
| `SARVAM_API_KEY` | Speech recognition uses the browser (Chrome). Spoken prompts use browser speech synthesis. The banner says "Sarvam key not set". |
| `GEMINI_API_KEY` | Fields come from the local rule-based extractor. Fields it cannot find are asked about one by one. The banner says "Gemini key not set". |
| Both | The whole flow still works in Chrome using browser speech and the rule-based extractor. |
| Browser has no speech recognition | A text box appears so the flow can still be completed by typing. |

## 7. Non-functional requirements
- Starts with `docker compose up --build` and opens on port 3000 showing the real app.
- No secret in the repository. `.env.example` lists every variable.
- Mobile first, one-hand use, buttons at least 48 px, text shown with every spoken message.
- Privacy: employer phone only as a salted SHA-256 hash; the worker phone is shown only on that worker's own card; intro audio is never stored; the worker can delete the card.
- Cost: no OpenAI, Anthropic or OpenRouter calls. Only Sarvam and Gemini (free tiers or low cost), each optional.

## 8. Deliberate differences from the Round 1 submission
| Round 1 text | Prototype | Reason |
|---|---|---|
| 60-second intro | 30-second intro | Sarvam's real-time REST endpoint accepts audio up to 30 seconds. Longer audio needs its batch API. |
| Supabase | JSON file plus audio files in a Docker volume | Supabase needs project keys; the app must start without keys. Supabase is the production plan. |
| Phone OTP | OTP code shown on screen | No SMS provider in the prototype. |
| QR for employers | QR opens the card page, which has an "Add a reference" button | One QR serves both families and employers. |

## 9. Success criteria for the prototype
1. A fresh clone runs with `docker compose up --build` and shows the home screen.
2. A person can go from tapping the mic to a downloaded PNG card in under 3 minutes.
3. The Hindi-English sample produces exactly the expected fields in `docs/TEST_SCENARIOS.md`.
4. A reference recorded on the reference page appears on the card page and plays back.
5. Every failure case in `docs/APP_FLOW.md` section 5 shows the specified message instead of a blank screen or crash.

## 10. Risks
| Risk | Mitigation |
|---|---|
| Fake references (a friend poses as an employer) | Label as "Phone verified" only, never "verified employer". State this in the deck. |
| Browser speech and the microphone recorder can conflict on some Android phones | The reference page records audio first; a transcript is optional and editable. |
| Speech accuracy on regional accents | Read-back and confirm every field; ask only about low-confidence fields. |
| Provider cost or outage | Every provider has a fallback and every key is optional. |
| Microphone needs HTTPS except on localhost | Record on the laptop for the demo, or use an HTTPS tunnel and set `PUBLIC_BASE_URL`. |
