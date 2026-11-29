# ThyWord — Data Schema and API Contracts

> Placement: Project /docs/DATA_SCHEMA.md
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 (see `docs/TECH_STACK.md`)

## 1. Storage
- File `data/db.json`, shape below. All reads and writes go through `lib/store.js`.
- `lib/store.js` keeps a promise chain as a lock, writes to `data/db.json.tmp`, then renames it over `data/db.json` (atomic). If the file does not exist or is invalid JSON, start from the empty shape.
- Audio: `data/audio/<referenceId>.<ext>` (`webm`, `mp4` or `ogg`). The intro audio is never stored.
- Salt: `data/.salt` holds 16 random bytes in hex, created on first use.

```json
{
  "cards": { "<cardId>": { /* Card */ } },
  "references": { "<referenceId>": { /* Reference */ } }
}
```
IDs: `crypto.randomBytes(5).toString("hex")` (10 lowercase hex characters).

## 2. Card
```json
{
  "id": "a1b2c3d4e5",
  "deleteToken": "32 hex characters",
  "name": "Kavita",
  "skills": ["Cooking"],
  "experienceYears": 8,
  "area": "Indiranagar",
  "availability": { "days": [], "start": "07:00", "end": "11:00" },
  "pay": { "amount": 6000, "unit": "month" },
  "phone": "9876543210",
  "languageCode": "hi-IN",
  "transcript": "Mera naam Kavita hai ...",
  "createdAt": "2026-11-29T10:00:00.000Z"
}
```
| Field | Rule |
|---|---|
| `name` | 1 to 60 characters, trimmed |
| `skills` | 1 to 5 items, each from the taxonomy: Cooking, Driving, Tailoring, Cleaning, Childcare, Elder care, Laundry, Gardening, Other |
| `experienceYears` | integer 0 to 60 |
| `area` | 1 to 60 characters |
| `availability.days` | array of `Mon..Sun`, empty means every day |
| `availability.start` and `end` | `HH:MM`, 24-hour, `start` before `end` |
| `pay.amount` | integer 100 to 1,000,000 |
| `pay.unit` | `month`, `day` or `hour` |
| `phone` | 10 digits starting 6 to 9 (strip spaces, `+91` and leading 0). Demo numbers are fine |
| `languageCode` | one of `hi-IN`, `te-IN`, `ta-IN`, `kn-IN`, `en-IN` |
| `transcript` | up to 1,000 characters |

## 3. Reference
```json
{
  "id": "f6e5d4c3b2",
  "cardId": "a1b2c3d4e5",
  "audioFile": "f6e5d4c3b2.webm",
  "transcript": "Kavita ne mere ghar 14 mahine kaam kiya ...",
  "languageCode": "hi-IN",
  "durationS": 14,
  "monthsWorked": 14,
  "employerLocality": "Indiranagar",
  "phoneHash": "64 hex characters",
  "createdAt": "2026-11-29T10:05:00.000Z"
}
```
`phoneHash = sha256(salt + ":" + cardId + ":" + normalisedPhone)` in hex. Including `cardId` stops the same phone being linked across cards. One reference per `phoneHash`. `monthsWorked` is an integer 1 to 600 or null. `employerLocality` is 1 to 60 characters. `durationS` is 5 to 20.

## 4. Common response shape
Success: `{ "ok": true, ... }`. Failure: `{ "ok": false, "error": "<code>", "message": "<plain English>" }` with the matching HTTP status. Never return stack traces.

Error codes: `bad_request` (400), `forbidden` (403), `not_found` (404), `duplicate` (409), `too_large` (413), `key_not_set` (501), `provider_failed` (502), `otp_invalid` (400), `otp_locked` (429), `server_error` (500).

## 5. Endpoints
### GET `/api/config`
Response:
```json
{
  "ok": true,
  "publicBaseUrl": "",
  "providers": { "sarvam": false, "gemini": false },
  "limits": { "maxIntroSeconds": 30, "minVoicedSeconds": 3, "maxReferenceSeconds": 20, "minReferenceSeconds": 5 }
}
```
`publicBaseUrl` is `PUBLIC_BASE_URL` or an empty string. The browser then uses `window.location.origin`.

### POST `/api/stt`
Multipart fields: `file` (audio blob, required), `languageCode` (`unknown` default or one of the five codes).
- No Sarvam key: `501 { ok:false, error:"key_not_set" }`. The browser then uses its own recogniser.
- Success: `{ ok:true, provider:"sarvam", transcript:"...", languageCode:"hi-IN" }`.
- Sarvam failure after one retry: `502 { ok:false, error:"provider_failed" }`.

### POST `/api/extract`
Body: `{ "transcript": "string", "languageCode": "hi-IN" }`.
Response:
```json
{
  "ok": true,
  "provider": "gemini",
  "fields": {
    "name": "Kavita", "skills": ["Cooking"], "experienceYears": 8, "area": "Indiranagar",
    "availability": { "days": [], "start": "07:00", "end": "11:00" },
    "pay": { "amount": 6000, "unit": "month" }, "phone": null
  },
  "confidence": { "name": 0.95, "skills": 0.9, "experienceYears": 0.9, "area": 0.9, "availability": 0.9, "pay": 0.85, "phone": 0 },
  "missing": ["phone"],
  "lowConfidence": []
}
```
`provider` is `gemini` or `heuristic`. `missing` lists fields that are null. `lowConfidence` lists fields with confidence below 0.6 that are not null. If Gemini fails for any reason, run the heuristic and set `provider:"heuristic"`. Never return a 5xx for a Gemini failure.

### POST `/api/tts`
Body: `{ "text": "string up to 1000 characters", "languageCode": "hi-IN" }`.
- Success: `{ ok:true, provider:"sarvam", mime:"audio/wav", audioBase64:"..." }`.
- No key or failure: `{ ok:false, error:"key_not_set" | "provider_failed" }` with status 200 so the browser falls back quietly.

### POST `/api/cards`
Body: the Card fields (without `id`, `deleteToken`, `createdAt`) plus `transcript` and `languageCode`.
Success `201`: `{ ok:true, id:"a1b2c3d4e5", deleteToken:"...", cardPath:"/c/a1b2c3d4e5" }`. Validation failure `400` with `message` naming the field.

### GET `/api/cards/[id]`
Success: `{ ok:true, card:{ ...Card without deleteToken }, references:[ { id, audioUrl:"/api/audio/<file>", transcript, languageCode, durationS, monthsWorked, employerLocality, createdAt } ] }`. References are newest first. Never include `phoneHash`. `404 not_found` for an unknown id.

### DELETE `/api/cards/[id]`
Header `x-delete-token: <token>`. Deletes the card, its references and their audio files. Wrong or missing token: status 403 with `error:"forbidden"`. Success `{ ok:true }`.

### POST `/api/cards/[id]/otp`
Body: `{ "phone": "9876543210" }`.
Success: `{ ok:true, otpId:"...", code:"4821", expiresInSeconds:600 }`. The code is returned on purpose (demo). Store `{ otpId, cardId, phoneNormalised, code, wrongCount, expiresAt }` in a `globalThis` Map. Invalid phone: `400 bad_request`.

### POST `/api/cards/[id]/references`
Multipart fields: `audio` (blob, required), `otpId`, `code`, `phone`, `transcript` (optional), `languageCode`, `durationS`, `monthsWorked` (optional), `employerLocality` (required).
Checks in this order: card exists, `otpId` matches card and phone, not expired, not locked, code correct (else increment `wrongCount`; at 3 return `429 otp_locked`), `durationS` between 5 and 20, audio under 2 MB, locality present, no existing reference with the same `phoneHash` (else `409 duplicate`).
Success `201`: `{ ok:true, referenceId:"..." }`. Delete the OTP entry after success.

### GET `/api/audio/[file]`
Validate the name with `^[a-z0-9]+\.(webm|mp4|ogg|wav)$`. Stream the file with `Content-Type` from the extension (`audio/webm`, `audio/mp4`, `audio/ogg`, `audio/wav`) and `Cache-Control: no-store`. `404` if missing.

## 6. Normalisation rules (`lib/normalize.js`)
- Times: 24-hour `HH:MM`. "7 to 11 in the morning" is `07:00` to `11:00`. If the end hour is not greater than the start hour and no morning word follows it, add 12 to the end ("9 to 1" is `09:00` to `13:00`).
- Pay unit: month words, day words, hour words as listed in `skills/voice-profile-extraction/SKILL.md`. Default `month`.
- Phone: digits only, remove `+91` or a leading `0`, must be 10 digits starting 6 to 9.
- Display: pay shown as `₹6,000 / month`; times as `7:00 AM to 11:00 AM`.
