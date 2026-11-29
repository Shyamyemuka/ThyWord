# ThyWord

A voice-first tool for India. A worker speaks for up to 30 seconds in their own language and gets a bilingual work card with a QR code. Past employers add short spoken references that stay with the worker. Built for the Scaler x Wispr Flow "India Runs on Voice" hackathon, Round 2.

It is a tool, not an agent: no chat, no booking, no commissions.

## Run it
You need Docker with Compose. No keys and no `.env` file are required.

```bash
docker compose up --build
```
Open http://localhost:3000. Use Chrome for the best voice support.

Try it: tap a language tile (optional), tap the big mic, and say something like:
"Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina."
Or tap one of the three sample buttons if your microphone is not available.

## What works without keys
Speech recognition and spoken prompts use your browser. Fields are extracted by a local rule-based extractor, and any field it cannot find is asked about one by one. The banner at the top shows which services are active.

## Optional keys (better speech and extraction)
Copy `.env.example` to `.env` and fill in:
| Variable | Enables |
|---|---|
| `SARVAM_API_KEY` | Sarvam speech to text and text to speech for Indian languages (get a key at dashboard.sarvam.ai) |
| `GEMINI_API_KEY` | Gemini field extraction (get a key in Google AI Studio) |
| `GEMINI_MODEL` | Model name if the default is not available to your project |
| `PUBLIC_BASE_URL` | Address placed inside QR codes, for example an HTTPS tunnel URL |
Then run `docker compose up --build` again. Never commit `.env`.

## How it works
1. Record up to 30 seconds -> transcript (Sarvam, or browser, or typed).
2. Transcript -> fields with confidence (Gemini, or local rules).
3. The app asks only about missing or unclear fields, reads everything back, and lets you correct one field.
4. A card with a QR code and a downloadable PNG is created.
5. An employer opens the card link, enters a phone number and the on-screen OTP code, records 5 to 20 seconds, and confirms. The reference appears on the card, labelled "Phone verified".

## Notes and limits
- The microphone needs HTTPS or `localhost`. To record on a phone, use an HTTPS tunnel and set `PUBLIC_BASE_URL`.
- Sarvam's real-time endpoint accepts audio up to 30 seconds, so the intro is limited to 30 seconds in this prototype.
- The OTP is shown on screen on purpose (no SMS in the prototype). "Phone verified" proves a unique phone number, not real work history.
- Employer phone numbers are stored only as salted hashes. Intro audio is never stored. Data is kept in a Docker volume (`thyword-data`).

## Project layout
`app/` pages and API routes · `components/` UI · `lib/` logic and providers · `docs/` product and technical documents · `skills/` build instructions for AI coding agents · `data/` runtime storage (not committed).

## Stack
Node.js 26 · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 · optional Sarvam (`saaras:v4`, `bulbul:v3`) and Gemini (`gemini-3.5-flash-lite`).
