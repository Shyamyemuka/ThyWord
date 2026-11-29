# ThyWord — App Flow (screens, voice flow, error handling)

> Placement: Project /docs/APP_FLOW.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 · Sarvam `saaras:v4` / `bulbul:v3` · Gemini `gemini-3.5-flash-lite`

## 1. Screens and routes
| Route | Type | Purpose |
|---|---|---|
| `/` | Client page | Worker flow: record, check, fix, create card |
| `/c/[id]` | Server page (dynamic) with client parts | Card view for families and employers, with Add a reference button |
| `/c/[id]/reference` | Client page | Employer flow: phone, OTP, record, review, confirm |
| `/api/...` | Route handlers | See `docs/DATA_SCHEMA.md` |

## 2. Constants (single file `lib/config.js`, imported everywhere)
```
MAX_INTRO_SECONDS = 30       MIN_VOICED_SECONDS = 3
SILENCE_STOP_SECONDS = 3     SILENCE_RMS = 0.015
MAX_REFERENCE_SECONDS = 20   MIN_REFERENCE_SECONDS = 5
LOW_CONFIDENCE = 0.6         MAX_RECORD_TRIES = 3     MAX_FIELD_TRIES = 2
OTP_LENGTH = 4               OTP_TTL_SECONDS = 600    OTP_MAX_WRONG = 3
```

## 3. Flow A — worker creates a card (`/`)
States: `idle -> recording -> transcribing -> extracting -> asking_missing -> readback -> fixing -> creating -> done`

| Step | Worker does or says | App says and shows | Next state |
|---|---|---|---|
| A1 Welcome | Opens the page | Speaks and shows the welcome line (section 6). Big mic button. Four language tiles, none selected (auto-detect). Banner: which providers are active. | idle |
| A2 Record | Taps the mic and speaks: "Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina." | Waveform and a seconds counter. Stops on tap, after 30 seconds, or after 3 seconds of silence. | transcribing |
| A3 Transcribe | Waits | Spinner with the text "Listening to your words". Shows the transcript when ready. | extracting |
| A4 Extract | Waits | Spinner with "Finding the details". | asking_missing or readback |
| A5 Ask missing | Answers by voice or taps the field | For each missing or low-confidence field, one short question (section 6) with a mic button and a typing box. | readback |
| A6 Read-back | Taps Yes or No, or says it | Speaks and shows: "Kavita. Cooking, 8 years. Indiranagar. 7 to 11 in the morning. 6,000 rupees a month. Is this right?" Fields are listed under it. Phone digits are read one by one. Buttons: Yes, No, Replay. | creating (Yes) or fixing (No) |
| A7 Fix | Taps a field and speaks the new value, for example "pay 6500" | Re-records only that field and updates it. After 2 failed tries the field opens for typing. Back to read-back. | readback |
| A8 Create | Waits | POST `/api/cards`. Speaks "Your card is ready." | done |
| A9 Card | Taps Download, Share or Open | Bilingual card, QR, Download PNG, Share on WhatsApp, Open card page. | — |

## 4. Flow B — employer adds a spoken reference (`/c/[id]/reference`)
States: `phone -> otp -> recording -> review -> saving -> saved`
| Step | Employer does | App says and shows |
|---|---|---|
| B1 | Opens the QR link, taps "Add a reference" | Worker name. Field: "Your phone number" (10 digits). Text: "Your number is never shown." |
| B2 | Enters the number, taps Send code | POST `/api/cards/[id]/otp`. Shows "Your code is 4821 (demo: a real SMS in production)". |
| B3 | Types the code | Wrong code: "That code is not right." After 3 wrong codes: "Too many tries. Start again." |
| B4 | Taps the mic | Speaks and shows: "Tell us your area, how long [Name] worked for you, and whether you recommend her." (use "him" or "her" only if known; default to the worker's name). 15-second target, 20-second maximum. |
| B5 | Speaks | Audio is recorded. A transcript is made on a best-effort basis. Under 5 seconds: "That was too short. Please say a little more." |
| B6 | Reviews | Shows playback, the transcript (editable), and two fields: "Your area" and "Months worked", filled from the transcript when found. If either is empty the app asks once: "Which area are you in?" or "For how many months did she work for you?" |
| B7 | Taps Confirm | POST `/api/cards/[id]/references`. Shows "Saved. Thank you." Duplicate phone: "You have already added a reference for this worker." |

## 5. When things go wrong
| Case | Detection | Message (spoken and shown) | What the app does |
|---|---|---|---|
| Too short or noisy | Voiced time under 3 seconds, or average level below threshold | "I could not hear you clearly. Please move somewhere quieter and try again." | Reset to idle. After 3 failed tries show the typed form. |
| Mic permission blocked | `getUserMedia` rejects | "The microphone is blocked. Tap the lock icon in the address bar and allow the microphone." | Show an icon guide. Show the typed form. |
| Browser cannot recognise speech | No `SpeechRecognition` and no Sarvam key | "Voice recognition is not available in this browser. Please open this page in Chrome, or type below." | Show the typed text box. |
| Sarvam error or timeout (20 s) | Non-200 or timeout | None shown on the first failure | Retry once, then fall back to browser recognition, then the typed box. |
| Gemini error, timeout (12 s) or invalid JSON | Non-200 or parse failure | None | Use the rule-based extractor. Mark provider as `heuristic`. |
| Missing field | Field is null | One short question per field (section 6) | Ask by voice or typing. |
| Low confidence | Field confidence below 0.6 | "Did you say 5,000 or 15,000 rupees?" style confirmation, naming the two candidates when known | Ask only about that field. |
| Mixed language | Transcript mixes scripts | None | Keep the worker's own words beside the English fields on the card. |
| Self-correction | "5000 nahi 6000", "actually", "matlab", "sorry" | None | Keep the final value only. |
| Misheard | Worker taps No | "Which part is wrong?" with a button for each field | Fix that field only. |
| Offline | `navigator.onLine` is false, or fetch fails | "No internet. Your recording is saved and will be sent when you are back online." | P2: queue the upload with a retry button. P0: show the message and a Retry button. |
| OTP wrong x3 | Counter | "Too many tries. Start again." | Back to B1 |
| Duplicate reference | Same phone hash and card | "You have already added a reference for this worker." | Stay on B7 |
| Unknown card | 404 | "We could not find this card." | Link to the home page |
| Browser cannot speak a language | No matching voice | None | Show text only, with a Replay button that retries |

Every spoken message is also shown as text and has a Replay button.

## 6. Words used in the interface
Fixed phrases, English plus four languages. **Have a native speaker check the Hindi, Telugu, Tamil and Kannada lines before the demo video.** If a language is unknown, use English.

### Welcome
| Lang | Text |
|---|---|
| en | Press the big mic and tell us about your work, in your own language. |
| hi | बड़ा माइक दबाइए और अपने काम के बारे में अपनी भाषा में बताइए। |
| te | పెద్ద మైక్ నొక్కి, మీ పని గురించి మీ భాషలో చెప్పండి. |
| ta | பெரிய மைக்கை அழுத்தி, உங்கள் வேலையைப் பற்றி உங்கள் மொழியில் சொல்லுங்கள். |
| kn | ದೊಡ್ಡ ಮೈಕ್ ಒತ್ತಿ, ನಿಮ್ಮ ಕೆಲಸದ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಹೇಳಿ. |

### Read-back template (placeholders: name, skills, years, area, start, end, pay)
| Lang | Text |
|---|---|
| en | {name}. {skills}, {years} years. {area}. {start} to {end}. {pay} rupees a month. Is this right? |
| hi | {name}। {skills}, {years} साल। {area}। {start} से {end} बजे। महीने के {pay} रुपये। क्या यह सही है? |
| te | {name}. {skills}, {years} సంవత్సరాలు. {area}. {start} నుండి {end} వరకు. నెలకు {pay} రూపాయలు. ఇది సరైనదేనా? |
| ta | {name}. {skills}, {years} ஆண்டுகள். {area}. {start} முதல் {end} வரை. மாதத்திற்கு {pay} ரூபாய். இது சரியா? |
| kn | {name}. {skills}, {years} ವರ್ಷಗಳು. {area}. {start} ರಿಂದ {end} ರವರೆಗೆ. ತಿಂಗಳಿಗೆ {pay} ರೂಪಾಯಿ. ಇದು ಸರಿಯೇ? |

Pay unit words: month as above; for day or hour replace "a month" with "a day" or "an hour" in English and use the same pattern in the other languages with the matching word. If a unit translation is unknown, speak the English unit word. Pronounce amounts above 4 digits with commas ("10,000").

### Card labels
| Key | en | hi | te | ta | kn |
|---|---|---|---|---|---|
| skills | Skills | कौशल | నైపుణ్యాలు | திறன்கள் | ಕೌಶಲ್ಯಗಳು |
| experience | Experience | अनुभव | అనుభవం | அனுபவம் | ಅನುಭವ |
| area | Area | इलाका | ప్రాంతం | பகுதி | ಪ್ರದೇಶ |
| availability | Free time | उपलब्ध समय | అందుబాటు సమయం | கிடைக்கும் நேரம் | ಲಭ್ಯ ಸಮಯ |
| pay | Pay | वेतन | జీతం | சம்பளம் | ಸಂಬಳ |
| references | Spoken references | बोली गई सिफ़ारिशें | మాటల్లో సిఫార్సులు | குரல் பரிந்துரைகள் | ಧ್ವನಿ ಶಿಫಾರಸುಗಳು |

### Questions for missing fields (English; translate with the same pattern if time allows, otherwise speak English)
- name: "What is your name?"
- skills: "What work do you do?"
- experience: "How many years have you done this work?"
- area: "Which area do you work in?"
- availability: "Which days and hours are you free?"
- pay: "How much do you charge, and for what: a month, a day, or an hour?"
- phone: "What is your phone number? Say the ten digits."

### Yes and No words accepted by voice
Yes: yes, haan, han, ha, ji, ji haan, theek hai, sahi, sahi hai, avunu, sari, aam, ama, houdu, hauda, हाँ, हां, ठीक, सही, అవును, సరే, ஆம், சரி, ಹೌದು, ಸರಿ.
No: no, nahi, nahin, na, galat, kaadu, kadu, illa, illai, beda, नहीं, ना, गलत, కాదు, లేదు, இல்லை, ಇಲ್ಲ, ಬೇಡ.
Anything else: ask once more, then show the Yes and No buttons only.

## 7. Card view (`/c/[id]`)
- Header: worker name, skills as chips, area, experience, availability, pay.
- The worker's own words in their script, in quotation marks, under the English details.
- Count: "N spoken references (phone verified)".
- Each reference: play button, 15-second waveform or a progress bar, English transcript (or "Transcript not available"), employer area, "Phone verified" label, months worked.
- Buttons: Call, WhatsApp, Add a reference, Download card image.
- Never show an employer phone number.

## 8. Card image (PNG, 1080 x 1350)
Draw on a `<canvas>` after `document.fonts.ready`. Wait for `document.fonts.load('32px "Noto Sans Telugu"', text)` style loads for the active script. Layout: a deep teal header band with the name in white (72 px); skill chips in marigold; rows of English label, native label and value; a 360 px QR code on a white tile bottom left with the caption "Scan to hear references" and its native translation; footer "ThyWord". Export with `canvas.toBlob`. The file name is `thyword-card-<name>.png` with spaces replaced by hyphens.

## 9. Visual design notes
- Subject: a printed visiting card that a worker can hold up, so the product should feel like a card, not a dashboard.
- Palette: Teal ink `#0F4C4A`, Marigold `#F2A900`, White `#FFFFFF`, Ink `#14201F`, Mint `#E3F1EE`, Alert red `#B3261E`.
- Type: one family, Noto Sans, for every script, so mixed-script lines sit evenly. Load the Devanagari, Telugu, Tamil and Kannada faces from Google Fonts with a `<link>` in the layout, and let it fail silently when offline. Do not use `next/font/google` (it fetches at build time and can break an offline Docker build).
- The mic button is the one memorable element: large, marigold ring, teal centre. Everything else stays quiet.
- Rounded corners only on the mic, chips and card; plain rectangles elsewhere. No decorative gradients. Motion only for the mic pulse while recording and the button press.
- Sentence case, plain verbs, errors say what happened and what to do next, never apologise.
- Keyboard focus visible, `prefers-reduced-motion` respected, contrast at least 4.5:1.
