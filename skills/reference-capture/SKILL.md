---
name: reference-capture
description: Build the employer reference flow at /c/[id]/reference and its APIs: phone entry, simulated on-screen OTP, 5 to 20 second voice recording, transcript review, months and area fields, duplicate blocking, and playback on the card page. Use whenever the task mentions references, OTP, employers, phone hashing, audio upload, or /api/cards/[id]/references.
---

# Reference capture

> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1.

## Screen states
`phone -> otp -> recording -> review -> saving -> saved` (`docs/APP_FLOW.md` section 4).

## Client steps
1. Load the card with `GET /api/cards/[id]` to show the worker name. 404 shows "We could not find this card."
2. Phone: 10 digits (strip spaces, `+91`, leading 0). `POST /api/cards/[id]/otp`. Show the returned code in a highlighted box: "Your code is 4821 (demo: a real SMS in production)".
3. OTP entry: 4 digits. The server counts wrong tries (3 max). The client only submits it with the recording at the end, but may check the format locally.
4. Prompt (spoken and shown): "Tell us your area, how long {Name} worked for you, and whether you recommend them." Use the worker name, avoid guessing gender.
5. Record with `MediaRecorder` (first supported of `audio/webm;codecs=opus`, `audio/webm`, `audio/mp4`). Stop on tap, at 20 seconds, or after 3 seconds of silence. Under 5 seconds: "That was too short. Please say a little more." and reset.
6. Transcript is best effort and optional. Order: `/api/stt` if the server has a Sarvam key (send the same blob, `languageCode` unknown); else browser `SpeechRecognition` started at the same time as the recorder; else an empty, editable text box. On some Android phones the browser recogniser and the recorder cannot share the microphone. If recognition errors, ignore it silently and keep the audio.
7. Review: audio player, transcript box (editable), "Your area" (required), "Months worked" (number, optional). Prefill from `/api/extract` style heuristics when the transcript contains "N mahine", "N months", "N saal" (years times 12) and a capitalised place before "mein", "me", "lo" or after "near", "in". If area is empty when confirming, ask: "Which area are you in?" once.
8. Confirm: `POST /api/cards/[id]/references` multipart with `audio`, `otpId`, `code`, `phone`, `transcript`, `languageCode`, `durationS` (rounded from the timer), `monthsWorked`, `employerLocality`.
9. Responses: 201 shows "Saved. Thank you." and a link back to the card; `409 duplicate` shows "You have already added a reference for this worker."; `429 otp_locked` shows "Too many tries. Start again." and resets to the phone step; `otp_invalid` shows "That code is not right."

## Server rules (see `docs/DATA_SCHEMA.md` for the exact order)
- `phoneHash = sha256(salt + ":" + cardId + ":" + phone)`. Never store or log the plain employer phone. Never return `phoneHash`.
- Save the audio to `data/audio/<referenceId>.<ext>` where `ext` comes from the uploaded MIME type (`webm`, `mp4`, `ogg`). Reject files over 2 MB.
- Delete the OTP entry after a successful save.

## Card page display
- Newest first. Each reference: play button using `<audio controls src="/api/audio/<file>">`, English transcript (or "Transcript not available"), `employerLocality`, `monthsWorked` ("worked 14 months"), and the label "Phone verified".
- Never label anything "verified employer".

## Checks
- A reference recorded in Chrome plays back on the card page after a reload.
- The same phone cannot add a second reference to the same card; it can add one to a different card.
- Network responses on the card page contain no phone number and no `phoneHash`.
