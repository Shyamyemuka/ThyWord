# Hard constraints for the ThyWord prototype

Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 · Sarvam `saaras:v4` / `bulbul:v3` · Gemini `gemini-3.5-flash-lite`.

These rules come from the hackathon and from cost limits. Break none of them.

1. `docker compose up --build` must start the app and show the home screen with no `.env` file and no secret keys. A feature that needs a key shows "key not set" or falls back.
2. Never commit a real key. `.env` is git-ignored. `.env.example` has placeholders only.
3. Models: only Sarvam (speech) and Gemini (field extraction), both optional. Never call OpenAI, Anthropic or OpenRouter.
4. Dependencies: only `next`, `react`, `react-dom`, `qrcode`, at the exact versions in `package.json`. No TypeScript, Tailwind, database server or ORM. Adding anything needs a written reason in `CLAUDE.md`.
5. Next.js 16.4.6: `params` is a Promise (`await params`); API routes and data-reading pages export `dynamic = "force-dynamic"`; browser-only code lives in client components; no `next/font/google`; no `NEXT_PUBLIC_` variables; no custom webpack config.
6. Provider keys and the phone salt stay on the server. Never send them to the browser.
7. Privacy: employer phone only as a salted SHA-256 hash, never shown or logged. Intro audio is never saved. Reference labels say "Phone verified", never "verified employer".
8. Every spoken message is also shown as text and has a Replay button.
9. Plain JavaScript and plain CSS. Mobile first, 360 px wide must work, buttons at least 48 px.
10. Intro recording maximum is 30 seconds (the Sarvam real-time limit).
11. Do not rewrite the docs. If a doc and the code disagree, fix the code, or ask the user before changing a doc.
