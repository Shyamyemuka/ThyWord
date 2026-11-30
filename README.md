# ThyWord

> **Voice-first digital identity, 5-star ratings, and phone-verified spoken references for India's informal workforce.**

[![Live Production](https://img.shields.io/badge/Live_App-thyword--chi.vercel.app-blue?style=for-the-badge&logo=vercel)](https://thyword-chi.vercel.app)
[![Docker Ready](https://img.shields.io/badge/Docker-Zero--Config-2496ED?style=for-the-badge&logo=docker)](https://github.com/Shyamyemuka/ThyWord)
[![Next.js 16](https://img.shields.io/badge/Next.js_16-Turbopack-black?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Edge_Functions-3ECF8E?style=for-the-badge&logo=supabase)](https://supabase.com)
[![Sarvam AI](https://img.shields.io/badge/Sarvam_AI-Indic_Voice_v4-orange?style=for-the-badge)](https://sarvam.ai)
[![Google Gemini](https://img.shields.io/badge/Gemini_3.5-Structured_Extraction-4285F4?style=for-the-badge&logo=google)](https://aistudio.google.com)

---

## Executive Summary

India's informal and gig economy comprises domestic workers, drivers, cooks, plumbers, electricians, and artisans who rely entirely on word-of-mouth. Existing resume platforms require literacy, typing, and digital sophistication, while aggregator platforms extract heavy commissions and control worker relationships.

**ThyWord** bridges this gap as a **direct tool, not an intermediary**:
- **30-Second Voice Intake:** Workers speak in their native tongue (**Hindi, Telugu, Tamil, Kannada, or English**).
- **Multimodal AI Pipeline:** Speech is transcribed with Sarvam AI, structured via Google Gemini, and verified through a voice readback.
- **Instant Digital Visiting Card:** Creates a bilingual card with a scannable QR code, downloadable WhatsApp-ready PNG, and one-tap share link.
- **Verified Audio References & 5-Star Ratings:** Past employers scan the card, verify via phone OTP, select a 1.0–5.0 half-star rating, and record authentic voice testimonials. Zero middleman, zero commissions.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Intake["1. Voice Input & Intake"]
        A[Worker Speaks in Native Tongue<br/>Hindi · Telugu · Tamil · Kannada · English] --> B[Browser MediaRecorder]
        B --> C[MIME Sanitizer & Audio Stream Normalizer]
    end

    subgraph Intelligence["2. AI Processing & Intelligence Engine"]
        C --> D[Sarvam AI STT<br/>saaras:v4]
        D --> E[Gemini Extraction Agent<br/>gemini-3.5-flash-lite]
        E --> F{Confidence & Completeness Evaluation}
        F -->|Low Confidence / Missing Fields| G[Targeted Voice Clarification Prompt]
        G --> E
        F -->|Verified & Normalized| H[Bilingual Spoken Readback & Confirmation]
    end

    subgraph Distribution["3. Identity & Distribution"]
        H --> I[Digital Visiting Card Engine]
        I --> J[HTML5 Canvas PNG Renderer<br/>Optimized for WhatsApp]
        I --> K[Dynamic QR Generator<br/>Production Deep-Link]
    end

    subgraph Storage["4. Security & Persistence"]
        I --> L[Device-Bound Cryptographic Token<br/>32-Byte Secret in LocalStorage + SHA-256 Hash]
        L --> M[Supabase Locked Edge Function<br/>thyword-store]
        M --> N[(PostgreSQL Workers & References)]
        M --> O[(Supabase Storage Bucket)]
    end

    subgraph References["5. Spoken Reference Engine"]
        P[Employer Scans QR Code] --> Q[Phone OTP Handshake]
        Q --> R[Anti-Fraud Guard<br/>Blocks Self-Vouching & Duplicate Hashes]
        R --> S[Record 15s Voice Reference]
        S --> M
    end
```

---

## Core Engineering Highlights

### 1. Robust Indic Voice Pipeline
- **Cross-Browser Audio Normalization:** Handles browser-specific WebM container quirks (Brave, Chrome, Safari, Edge) with automatic MIME sanitization (`audio/webm;codecs=opus` normalization) before dispatching to Sarvam STT.
- **Singleton Speech Orchestration:** Race-condition and overlapping audio guards with request tracking (`AbortController`) prevent concurrent playback during readback and clarification prompts.
- **Graceful Fallbacks:** In the absence of cloud API keys or connectivity, smoothly transitions to local Web Speech APIs and regex pattern matching without runtime crashes.

### 2. Device-Bound Cryptographic Ownership
- **No Passwords or Account Fatigue:** Workers are not burdened with accounts or passwords. Card ownership is bound to the device using a cryptographically random 32-byte hex token.
- **One-Way Server Hashes:** Only the SHA-256 hash is saved in Postgres. Public visitors and employers view cards in read-only mode (`delete` UI returns `null`).
- **Timing-Safe Deletion:** Edge functions validate deletion requests using constant-time string comparison (`timingSafeEqual`), making unauthorized card modifications impossible.

### 3. Anti-Fraud Reference Network
- **Self-Vouching Protection:** Prevents workers from entering their own phone number to give themselves fraudulent references.
- **Deduplication Engine:** Normalizes numbers to E.164 and checks SHA-256 hashes against prior submissions to ensure one authentic reference per employer.
- **Privacy-Preserving Display:** Phone numbers remain confidential; public viewers see only verified badges (e.g., `+91 ••••• •1234 — Phone Verified`).

### 4. Zero-Leak Shared Storage Architecture
- **Dual-Mode Persistence:** Operates through a unified storage interface (`lib/store.js`). Automatically selects Supabase Postgres + Storage or local JSON disk persistence (`DATA_DIR`).
- **No Secret Keys in Frontend or Docker:** Next.js client bundles, Docker images, and repository commits contain strictly zero `SUPABASE_SECRET_KEY` credentials. Communication routes through a locked Deno Edge Function (`thyword-store`) authenticated with Supabase's public publishable key.

---

## Getting Started

### Live Production Deployment
Experience the live application deployed on Vercel:  
**[https://thyword-chi.vercel.app](https://thyword-chi.vercel.app)**

### Option 1: Docker (Single Command)
Run the application locally in an isolated container. Pre-configured with shared cloud storage:

```bash
docker compose up --build
```
Access at **[http://localhost:3000](http://localhost:3000)**. Works across Chrome, Brave, Safari, and Edge.

### Option 2: Local Node.js
```bash
npm install
npm run dev
```

*Note: For local environment customization, see `.env.example`.*

---

## Technical Stack

| Layer | Technologies |
|---|---|
| **Frontend Framework** | Next.js 16 (App Router, Turbopack), React 19, Custom CSS (Light & Dark Modes), Framer Motion, Lucide Icons |
| **Speech & Audio** | Sarvam AI (`saaras:v4` STT, `bulbul:v3` TTS), Web Audio API, MediaRecorder |
| **AI Extraction Agent** | Google Gemini (`gemini-3.5-flash-lite`), Structured Schema Extraction |
| **Backend & Edge** | Supabase Edge Functions (Deno Runtime), Next.js Server API Routes |
| **Database & Media Storage** | Supabase PostgreSQL, Supabase Object Storage, Local JSON Fallback |
| **Graphics & Visualization** | OGL (WebGL Shader Background), HTML5 Canvas Card Renderer, QRCode |
| **Containerization** | Docker, Docker Compose (Multi-stage Node alpine build) |

---

## Privacy & Safety Principles

1. **Ephemerality of Intro Speech:** Worker onboarding audio is transcribed in memory and discarded immediately; only the extracted profile text is retained.
2. **Employer Voice Authenticity:** Only authentic employer reference recordings are stored and linked to the worker's card.
3. **Data Protection:** Employer phone numbers are hashed with SHA-256 before storage and never exposed in plaintext over public APIs.
