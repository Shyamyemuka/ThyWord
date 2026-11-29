---
name: voice-profile-extraction
description: Turn a spoken or typed intro transcript (Hindi, Telugu, Tamil, Kannada, English, or mixed) into structured work-card fields with per-field confidence. Use this skill whenever the task involves /api/extract, parsing a worker's transcript, the rule-based fallback extractor, missing-field questions, low-confidence handling, number or time normalisation, or the sample transcripts, even if the user does not say "extraction".
---

# Voice profile extraction

> Stack verified 29 Nov 2026: Node.js 26 LTS · Next.js 16.4.6 · React 19.3.1 · Gemini `gemini-3.5-flash-lite` · no other model.

## Output shape (always)
```json
{
  "fields": { "name": null, "skills": null, "experienceYears": null, "area": null,
              "availability": null, "pay": null, "phone": null },
  "confidence": { "name": 0, "skills": 0, "experienceYears": 0, "area": 0, "availability": 0, "pay": 0, "phone": 0 },
  "missing": [],
  "lowConfidence": []
}
```
- Unknown values are `null`, never guessed. Confidence is 0 to 1. `missing` lists null fields. `lowConfidence` lists non-null fields below 0.6.
- Field formats are in `docs/DATA_SCHEMA.md` section 2. Skills come only from: Cooking, Driving, Tailoring, Cleaning, Childcare, Elder care, Laundry, Gardening, Other.

## Two extractors, in this order
1. **Gemini** (only if `GEMINI_API_KEY` is set). One call, 12 second timeout. Use the prompt below. Parse the JSON, strip code fences, validate with `lib/validate.js`. On any failure, go to step 2.
2. **Rule-based** (`lib/extract-heuristic.js`, copied from `reference/extract-heuristic.js` in this skill folder). No network. Test with `node skills/voice-profile-extraction/reference/extract-heuristic.test.mjs`.

The response always names the provider that produced the result (`gemini` or `heuristic`).

## Gemini prompt (send as one user message; fill in the transcript)
```
You extract details from what an Indian domestic or local worker said about their work.
The text may be Hindi, Telugu, Tamil, Kannada or English, in any script, often mixed.
Return ONLY a JSON object with exactly these keys:
{"fields":{"name":string|null,"skills":string[]|null,"experienceYears":integer|null,"area":string|null,"availability":{"days":string[],"start":"HH:MM","end":"HH:MM"}|null,"pay":{"amount":integer,"unit":"month"|"day"|"hour"}|null,"phone":string|null},"confidence":{"name":number,"skills":number,"experienceYears":number,"area":number,"availability":number,"pay":number,"phone":number}}
Rules:
- Use null when the speaker did not say it. Never guess.
- skills only from: Cooking, Driving, Tailoring, Cleaning, Childcare, Elder care, Laundry, Gardening, Other.
- Convert spoken numbers and times to digits. "paanch hazaar" is 5000. Times are 24-hour HH:MM. "subah saat se gyarah" is 07:00 to 11:00. If the end hour is not after the start hour and no morning word is present, treat the end as afternoon or evening.
- If the speaker corrects themselves ("5000 nahi 6000", "actually", "matlab", "sorry"), keep only the final value.
- pay.unit is "month" unless the speaker says per day or per hour.
- phone is 10 digits starting 6 to 9, digits only.
- confidence is 0 to 1 for each field; use 0 when the value is null; use below 0.6 when the speech was unclear or the value is ambiguous.
- Keep names and areas in the speaker's own spelling, in Latin letters if the transcript used Latin letters.
Transcript:
"""
{TRANSCRIPT}
"""
```

## Rule-based extractor rules (what the reference code does)
- name: the word after "mera naam", "my name is", "na peru", "peru", "naam", or the equivalent in Devanagari, Telugu, Tamil, Kannada script.
- skills: keyword lists per skill (khana, cooking, driver, tailoring, silai, safai, and so on, plus native-script words).
- experience: a 1 to 2 digit number followed by saal, years, ella, varshalu and similar words.
- availability: `N se M`, `N nundi M`, `N to M` or a dash. Morning words (subah, udayam, morning) keep AM. Evening words (shaam, evening, pm) add 12 to both. With no word, an end hour not after the start hour gets +12.
- pay: numbers from 100 to 1,000,000 that have a currency word within 20 characters on the right or a unit word within 25 characters either side. The last candidate wins (this handles "5000 nahi 6000"). Phone numbers are removed first. Unit month by default, day or hour when those words appear.
- area: a capitalised word (or two) before "mein", "me", "lo", "la" or "में", or after "near", "in", "at".
- phone: 10 digits starting 6 to 9, after removing spaces and dashes between digits, ignoring a +91 or 0 prefix.
- Spoken number words with no digits (for example "pandrah hazaar") are not converted. The field stays missing and the app asks for it. With Sarvam in `codemix` mode numbers arrive as digits.

## What the app does with the result
- Ask one question per `missing` or `lowConfidence` field (`docs/APP_FLOW.md` sections 3 and 6). Maximum 2 tries per field, then open a text box.
- Low confidence on pay: name the candidates ("Did you say 5,000 or 15,000 rupees?").

## Do not
- Do not call any model except Gemini, and only when its key is set.
- Do not invent a phone number, an area or a name.
- Do not let a failed extraction return a server error; always return the heuristic result.
