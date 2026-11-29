# CLAUDE.md — ThyWord

> Placement: Project Root
> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React and React DOM 19.3.1 · qrcode 1.5.4 · Sarvam `saaras:v4` / `bulbul:v3` · Gemini `gemini-3.5-flash-lite`

## What this is
ThyWord is a voice-first tool for the Scaler x Wispr Flow "India Runs on Voice" hackathon (Round 2 prototype). A worker speaks a short intro in their own language and gets a bilingual work card with a QR code. Past employers add spoken references, labelled "Phone verified". It is a tool, not an agent: no chat, no booking, no commissions.

Build deadline: 30 Nov 2026, 11:59 pm. Work fast, keep scope to the P0 list in `docs/PRD.md`.

## Read these first, in order
1. `docs/PRD.md` (what and why, scope, behaviour without keys)
2. `docs/APP_FLOW.md` (screens, exact voice steps, error table, interface wording)
3. `docs/TECH_STACK.md` (exact versions, architecture, provider calls, Next.js 16 rules)
4. `docs/DATA_SCHEMA.md` (storage and every API contract)
5. `docs/IMPLEMENTATION_PLAN.md` (phase order and checks)
6. `skills/*/SKILL.md` (extraction, card generation, reference capture, provider adapters)
7. `.claude/rules/prototype-constraints.md` (hard rules)

## Commands
- Install: `npm ci`
- Develop: `npm run dev` (http://localhost:3000)
- Build and start: `npm run build && npm start`
- Docker: `docker compose up --build`
- Extractor test: `node skills/voice-profile-extraction/reference/extract-heuristic.test.mjs`
- Verify everything before submitting: run the `/verify-submission` command

## Conventions
- Plain JavaScript (ES modules), plain CSS in `app/globals.css`. Four dependencies only (see `package.json`, exact versions, no `^`).
- Constants live in `lib/config.js`. Strings and labels live in `lib/i18n.js`.
- API shape: `{ ok: true, ... }` or `{ ok: false, error, message }`. Never expose stack traces.
- Every route handler: `export const dynamic = "force-dynamic";` and `const { id } = await params;` where params exist.
- Client components start with `"use client";`. Keep browser APIs (MediaRecorder, SpeechRecognition, speechSynthesis, canvas) in client code.
- One git commit per phase of the plan.

## Never
- Never call OpenAI, Anthropic or OpenRouter. Only Sarvam and Gemini, both optional.
- Never require a key to start the app. Never commit `.env`.
- Never add a dependency without writing the reason here.
- Never show or log employer phone numbers. Never label a reference "verified employer".

## Where things go
- `app/` pages and API routes, `components/` UI, `lib/` logic, `data/` runtime storage (git-ignored).
- Docs in `docs/`, project skills in `skills/`, agent rules in `.claude/`.

## Added dependencies (reasons)
None.
