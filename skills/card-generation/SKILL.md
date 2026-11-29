---
name: card-generation
description: Build the bilingual work card (English plus the worker's language), its QR code, the downloadable 1080x1350 PNG, and the Share on WhatsApp link. Use whenever the task touches the card component, lib/card-image.js, QR codes, fonts for Devanagari, Telugu, Tamil or Kannada, canvas drawing, or the card page layout.
---

# Card generation

> Stack verified 29 Nov 2026: Next.js 16.4.6 · React 19.3.1 · qrcode 1.5.4 (the only runtime library besides Next and React).

## Inputs
A Card object (`docs/DATA_SCHEMA.md` section 2), the card URL, the language code, the label table in `docs/APP_FLOW.md` section 6, and the reference count.

## Card URL
`base = publicBaseUrl from /api/config, or window.location.origin`; `url = base + "/c/" + id`. The QR encodes this URL. Scanning it opens the card page, which also has the "Add a reference" button.

## QR
Client component only: `import QRCode from "qrcode"; const dataUrl = await QRCode.toDataURL(url, { width: 512, margin: 1 });`. Show it in an `<img>`. For the PNG, load that data URL into an `Image` and draw it with `ctx.drawImage`.

## PNG (lib/card-image.js, runs in the browser)
1. `await document.fonts.ready`, then `await document.fonts.load('32px "Noto Sans"', sampleText)` for the active script, with a `Promise.race` timeout of 1.5 seconds so a missing font never blocks the download.
2. Canvas 1080 x 1350. White background.
3. Header band 0 to 280, colour `#0F4C4A`. Name in white, 72 px bold, left padding 64. Under it, the worker's languages as small text.
4. Skills as chips (marigold `#F2A900`, ink text `#14201F`), wrapped, starting y 320.
5. Rows from y 460, spacing 120: English label (28 px, grey), native label (28 px, teal), value (44 px, ink). Rows: Skills, Experience (`8 years`), Area, Free time (`7:00 AM to 11:00 AM`), Pay (`₹6,000 / month`).
6. The worker's own words: the transcript trimmed to 140 characters in quotation marks, 30 px italic, wrapped to 3 lines.
7. Bottom block from y 1020: QR 360 x 360 on a white tile with a marigold border, caption beside it "Scan to hear references" and its native translation, and the line "N spoken references (phone verified)".
8. Footer "ThyWord" 28 px at y 1300.
9. Font stack: `"Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Kannada", system-ui, sans-serif`.
10. `canvas.toBlob(cb, "image/png")`, then an `<a download="thyword-card-<name>.png">` created from `URL.createObjectURL`. Revoke the URL after the click.
11. Wrap text with `ctx.measureText`; never let text run past x = 1016.

## Share on WhatsApp
`https://wa.me/?text=` + `encodeURIComponent(`${name} - ${skills.join(", ")}, ${area}. Hear spoken references: ${url}`)`. Open in a new tab with `rel="noopener"`.

## Call and WhatsApp buttons on the card page
- Call: `tel:+91<phone>`.
- WhatsApp: `https://wa.me/91<phone>`.

## Fonts
Add one `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Sans+Devanagari:wght@400;700&family=Noto+Sans+Telugu:wght@400;700&family=Noto+Sans+Tamil:wght@400;700&family=Noto+Sans+Kannada:wght@400;700&display=swap">` in `app/layout.js`. If it fails to load, the system fonts are used. Never use `next/font/google`.

## Checks
- The PNG opens and the QR scans from a phone camera when the link is reachable.
- Telugu, Hindi, Tamil and Kannada labels show real glyphs, not boxes, on the demo machine.
- A 40-character name and a 5-skill list do not overflow.
