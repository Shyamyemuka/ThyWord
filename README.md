# ThyWord

A voice-first platform for India's informal and gig workforce. A worker speaks for 30 seconds in their own language (Hindi, Telugu, Tamil, Kannada, or English) and receives a digital visiting card with a QR code and phone-verified spoken references. Built for the Scaler x Wispr Flow hackathon.

It is a tool, not an intermediary: no typing required, no middleman, zero commissions.

---

## Quick Start

### Option 1: Docker (Recommended for Judges)
No setup, `.env` file, or API keys required. Starts with shared Supabase storage pre-configured:

```bash
docker compose up --build
```
Open [http://localhost:3000](http://localhost:3000) in Chrome, Brave, Edge, or Safari.

### Option 2: Local Node.js
```bash
npm install
npm run dev
```

---

## How It Works

1. **Speak**: Tap the mic and speak naturally for up to 30 seconds about your work, timings, location, and expected pay.
2. **Extract**: Automatically extracted into structured fields using cloud AI (Gemini) or an offline rule-based heuristic.
3. **Confirm**: The app reads details back aloud for voice confirmation or quick 1-tap edits.
4. **Share**: Generates a card with a QR code and downloadable PNG formatted for WhatsApp sharing.
5. **Spoken References**: Past employers scan the QR code, verify via phone OTP, and record a 5–20 second voice reference stored directly on the card.

---

## Key Features

- **Cross-Browser Audio**: Works across Chrome, Brave, Safari, and Edge with automatic MIME sanitization and parallel browser STT fallback.
- **Shared Cloud Storage (Supabase)**: Permanent database and audio storage via a locked-down Supabase Edge Function (`thyword-store`) using public publishable keys. Zero secret keys exposed on Docker, GitHub, or Vercel.
- **Device-Bound Ownership**: Cryptographic 32-byte owner key stored locally on the creator's device. Public visitors see a strictly read-only card, while owners can delete cards or copy a private manage link (`/c/<id>?key=...`).
- **Harden Reference Security**: Blocks self-references (worker cannot vouch for themselves) and prevents duplicate references from the same phone number via SHA-256 phone hashes.
- **Zero-Key Fallback**: Runs completely offline out of the box using browser speech APIs, local regex heuristics, and local disk storage (`data/`).
- **Interactive UI**: Pull-cord theme switcher, dynamic WebGL shader backdrop, 12-hour AM/PM time selector, and Home page "My Cards" strip.

---

## Environment Variables (Optional)

Copy `.env.example` to `.env` or `.env.local` to customize providers:

| Variable | Description |
|---|---|
| `SUPABASE_URL` | Supabase project URL (defaults to pre-configured instance) |
| `SUPABASE_PUBLISHABLE_KEY` | Public publishable key for Edge Function storage |
| `SARVAM_API_KEY` | Cloud speech-to-text (`saaras:v4`) and text-to-speech (`bulbul:v3`) |
| `GEMINI_API_KEY` | Structured field extraction (`gemini-3.5-flash-lite`) |
| `PUBLIC_BASE_URL` | Public origin placed inside QR codes (e.g. Vercel URL or tunnel) |
| `DATA_DIR` | Local disk fallback folder (`./data`) when Supabase is disabled |

---

## Privacy & Safety

- Worker intro audio is **never stored**; only past employer voice references are kept.
- Employer phone numbers are stored strictly as SHA-256 hashes and are never revealed to viewers.
- Simulated on-screen OTP ensures verification without third-party SMS dependencies.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack) & React 19
- **Backend / Storage**: Supabase (Postgres, Storage, Deno Edge Functions) + Local JSON/fs fallback
- **Voice & AI**: Sarvam AI (Indian STT/TTS), Google Gemini, Web Speech API
- **Visuals**: OGL (WebGL GradientMesh), Lucide/SVG Icons, QR Code generation, HTML5 Canvas card renderer
