# ThyWord — Test Scenarios

> Placement: Project /docs/TEST_SCENARIOS.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4

## 1. Sample transcripts (used by the three sample buttons and by the extractor test)
The rule-based extractor in `skills/voice-profile-extraction/reference/extract-heuristic.js` produces exactly these results. The test file `extract-heuristic.test.mjs` asserts them.

### Sample A — clean Hindi-English (Latin script)
Text: `Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina.`
| Field | Expected |
|---|---|
| name | Kavita |
| skills | ["Cooking"] |
| experienceYears | 8 |
| area | Indiranagar |
| availability | start 07:00, end 11:00, days [] |
| pay | 6000 per month (the self-correction keeps the last amount) |
| phone | null, so the app asks for the phone number |

### Sample B — Telugu-English (Latin script)
Text: `Na peru Lakshmi, nenu 10 ella nunchi tailoring chesthunna, udayam 9 nundi 1 varaku free, Rajampet lo, nelaku 7000 rupayalu.`
| Field | Expected |
|---|---|
| name | Lakshmi |
| skills | ["Tailoring"] |
| experienceYears | 10 |
| area | Rajampet |
| availability | start 09:00, end 13:00 |
| pay | 7000 per month |
| phone | null |

### Sample C — noisy, spoken number words, fields missing
Text: `Mera naam Sunita, driver hoon, das saal ka experience, pandrah hazaar rupaye mahina, Hebbal mein, shaam ko free.`
| Field | Expected |
|---|---|
| name | Sunita |
| skills | ["Driving"] |
| area | Hebbal |
| missing | experienceYears, availability, pay, phone |
The app must ask one question for each missing field, in this order: experience, availability, pay, phone. This sample shows the error-handling flow without needing any key. With a Gemini key the same text should fill experience 10, pay 15000 per month and an evening availability.

## 2. Extra extractor checks
Text: `My name is Ravi, I am a driver for 5 years near Hebbal, 9 to 6 evening, 800 rupees per day, phone 98765 43210` gives name Ravi, skills Driving, experience 5, area Hebbal, pay 800 per day, phone 9876543210.

## 3. Voice flow checks (manual, Chrome on a laptop with a microphone)
| # | Do | Expect |
|---|---|---|
| 1 | Open `/` with no keys | Home screen, mic button, four language tiles, banner "Sarvam key not set, Gemini key not set" |
| 2 | Tap Sample A | Fields as above, read-back speaks and shows the sentence, asks for the phone number |
| 3 | Answer "9876543210" by typing | Read-back updates and shows the phone digits |
| 4 | Tap Yes | Card appears with QR, Download PNG, Share, Open |
| 5 | Tap No, then tap Pay, type 6500 | Read-back shows 6,500 |
| 6 | Tap Sample C | Questions for experience, availability, pay, phone, in that order |
| 7 | Tap the mic and stay silent | "I could not hear you clearly. Please move somewhere quieter and try again." |
| 8 | Fail 3 times | Typed form appears |
| 9 | Block the microphone in the browser | Icon guide plus typed form |
| 10 | Open in Firefox | "Voice recognition is not available in this browser. Please open this page in Chrome, or type below." |

## 4. Reference flow checks
| # | Do | Expect |
|---|---|---|
| 1 | Open `/c/<id>/reference`, enter an invalid phone (123) | Validation message, no OTP |
| 2 | Enter 9123456780, Send code | Code shown on screen |
| 3 | Type a wrong code 3 times | "Too many tries. Start again." |
| 4 | Correct code, record 2 seconds | "That was too short. Please say a little more." |
| 5 | Record 12 seconds, fill area and months, Confirm | "Saved. Thank you." The card page lists the reference with "Phone verified" and plays the audio |
| 6 | Repeat with the same phone | "You have already added a reference for this worker." |
| 7 | View the card page source and network responses | No `phoneHash`, no employer phone, no `deleteToken` |

## 5. Language checks
- Choose the Telugu tile: welcome and read-back are in Telugu, the card has Telugu labels. If no Telugu voice exists on the device, text is shown and Replay is available.
- Unknown language: English phrases.

## 6. Docker checks
| # | Do | Expect |
|---|---|---|
| 1 | Fresh clone, no `.env`, `docker compose up --build` | Build succeeds, app on port 3000 |
| 2 | Open http://localhost:3000 | The real home screen, not a default page |
| 3 | `docker compose down`, then `up` | Cards and audio still there |
| 4 | Create `.env` with `SARVAM_API_KEY` and `GEMINI_API_KEY`, `docker compose up --build` | Banner shows both providers active, speech comes from Sarvam |
| 5 | `git status` | No `.env`, no `data/`, no `node_modules/` tracked |
