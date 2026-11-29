# ThyWord — Implementation Plan (about 13 working hours)

> Placement: Project /docs/IMPLEMENTATION_PLAN.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 · Sarvam `saaras:v4` / `bulbul:v3` · Gemini `gemini-3.5-flash-lite`
> Deadline: build submission closes 30 Nov 2026, 11:59 pm. Aim to submit by 6 pm on 30 Nov.

Read first, in this order: `CLAUDE.md`, `docs/PRD.md`, `docs/APP_FLOW.md`, `docs/TECH_STACK.md`, `docs/DATA_SCHEMA.md`, then the four files in `skills/`.

Rules for the agent: build in the phase order below, finish a phase's check before starting the next, make one git commit per phase, never add a dependency, never read secrets at build time.

## Phase 0 — Set up (30 min)
- [ ] Create the GitHub repo (public). Copy every file from this package into the repo root.
- [ ] `npm ci` then `npm run dev`. Create `app/layout.js` and `app/page.js` with a placeholder so the page loads at http://localhost:3000.
- [ ] Commit "chore: scaffold".
Check: the placeholder page loads.

## Phase 1 — Foundations (1 h)
- [ ] `lib/config.js` with every constant from `docs/APP_FLOW.md` section 2.
- [ ] `lib/store.js` (atomic JSON store, `data/.salt`, ID helper) per `docs/DATA_SCHEMA.md` section 1.
- [ ] `lib/validate.js` (card, reference, phone), `lib/normalize.js` (times, pay units, phone), `lib/i18n.js` (phrases and labels from `docs/APP_FLOW.md` section 6).
- [ ] Copy `skills/voice-profile-extraction/reference/extract-heuristic.js` to `lib/extract-heuristic.js`.
Check: `node skills/voice-profile-extraction/reference/extract-heuristic.test.mjs` prints "all assertions passed".

## Phase 2 — API routes (1.5 h)
- [ ] Build every route in `docs/DATA_SCHEMA.md` section 5, with `export const dynamic = "force-dynamic";` and `const { id } = await params;`.
- [ ] `lib/providers/sarvam.js` (`stt`, `tts`) and `lib/providers/gemini.js` (`extract`) per `skills/provider-adapters/SKILL.md`. With no keys they must return a `key_not_set` result, never throw.
Check: the curl tests in section "API smoke tests" below all give the stated results, with no keys set.

## Phase 3 — Worker flow UI (2.5 h)
- [ ] `app/page.js` and components: ProviderBanner, LanguageTiles, Recorder (level meter, silence stop, 30 s cap), transcript box, FieldEditor, ReadBack (speak and show, Yes, No, Replay).
- [ ] `lib/speech-browser.js` (recognition and speaking wrappers).
- [ ] Pipeline in this order: record -> `/api/stt` (or browser recognition, or typed) -> `/api/extract` -> ask missing or low-confidence fields -> read-back -> fix -> create.
- [ ] A "Type instead" link that opens a text box, always available.
Check: in Chrome with no keys, tapping a sample transcript (Phase 6) or speaking Sample A reaches the read-back with the expected fields.

## Phase 4 — Card, QR, PNG, share (1 h)
- [ ] WorkCard component, QR via `qrcode`, `lib/card-image.js` per `skills/card-generation/SKILL.md`.
- [ ] Share on WhatsApp link: `https://wa.me/?text=` plus the encoded message and card URL.
Check: a downloaded PNG shows the English and native labels and a scannable QR.

## Phase 5 — Card page and reference flow (2 h)
- [ ] `app/c/[id]/page.js` (server, dynamic): fetch the card from the store, render WorkCard and ReferenceList.
- [ ] `app/c/[id]/reference/page.js` per `skills/reference-capture/SKILL.md`.
Check: a reference recorded on the reference page plays on the card page; a second try with the same phone shows the duplicate message.

## Phase 6 — P1 features and polish (1.5 h)
- [ ] Three sample buttons (texts in `docs/TEST_SCENARIOS.md`) that skip recording and run the same pipeline.
- [ ] Voice Yes and No at read-back, delete card, all spoken prompts through `/api/tts` with browser fallback.
- [ ] Styling per `docs/APP_FLOW.md` section 9. Mobile width 360 px must work.

## Phase 7 — Docker and clean-clone test (45 min)
- [ ] `docker compose up --build` from a fresh clone, with no `.env` file. The home screen must appear at http://localhost:3000 with the banner "Sarvam key not set, Gemini key not set".
- [ ] `docker compose down` then `up` again: cards and audio survive (named volume).
Check: `docs/SUBMISSION_CHECKLIST.md` section 2 passes.

## Phase 8 — Submission assets (2 h)
- [ ] Record the demo (`docs/DEMO_SCRIPT.md`) with real keys on your machine.
- [ ] Build the deck from `docs/PITCH_DECK_TEXT.md`, export a PDF with real text.
- [ ] Submit (`docs/SUBMISSION_CHECKLIST.md`).

## If time runs short, cut in this order
1. Voice Yes and No (keep buttons).
2. Delete card.
3. Sarvam text to speech (keep browser speech).
4. Voice correction of single fields (keep tapping and typing).
5. Reference transcript auto-extraction (keep the two typed fields).
Never cut: Docker start without keys, the worker flow, the card, the reference flow, the demo video, the deck.

## API smoke tests (run after Phase 2, app at http://localhost:3000)
```
curl -s http://localhost:3000/api/config
```
Expect `"ok":true` and `"providers":{"sarvam":false,"gemini":false}` with no keys.
```
curl -s -X POST http://localhost:3000/api/extract -H "Content-Type: application/json" -d '{"transcript":"Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina.","languageCode":"hi-IN"}'
```
Expect `"provider":"heuristic"`, name Kavita, pay 6000 per month, and `"missing":["phone"]`.
```
curl -s -X POST http://localhost:3000/api/cards -H "Content-Type: application/json" -d '{"name":"Kavita","skills":["Cooking"],"experienceYears":8,"area":"Indiranagar","availability":{"days":[],"start":"07:00","end":"11:00"},"pay":{"amount":6000,"unit":"month"},"phone":"9876543210","languageCode":"hi-IN","transcript":"test"}'
```
Expect status 201 with `id` and `deleteToken`. Use the returned id as CARD below.
```
curl -s http://localhost:3000/api/cards/CARD
curl -s -X POST http://localhost:3000/api/cards/CARD/otp -H "Content-Type: application/json" -d '{"phone":"9123456780"}'
head -c 6000 /dev/urandom > /tmp/clip.webm
curl -s -X POST http://localhost:3000/api/cards/CARD/references -F "audio=@/tmp/clip.webm;type=audio/webm" -F "otpId=OTPID" -F "code=CODE" -F "phone=9123456780" -F "languageCode=hi-IN" -F "durationS=12" -F "monthsWorked=14" -F "employerLocality=Indiranagar" -F "transcript=Kavita ne 14 mahine kaam kiya"
```
Replace OTPID and CODE with the values from the OTP response. Expect `"ok":true`. Run the same reference command again: expect status 409 `duplicate`. Then `curl -s http://localhost:3000/api/cards/CARD` shows one reference and no `phoneHash`.
