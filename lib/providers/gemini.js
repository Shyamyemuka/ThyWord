// lib/providers/gemini.js — Gemini field extraction adapter

function isKeySet() {
  const key = process.env.GEMINI_API_KEY;
  return key && key !== "" && key !== "your_gemini_key_here";
}

const PROMPT_TEMPLATE = `You extract details from what an Indian domestic or local worker said about their work.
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
"""`;

export async function extract(transcript) {
  if (!isKeySet()) return null;

  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  const key = process.env.GEMINI_API_KEY;
  const prompt = PROMPT_TEMPLATE.replace("{TRANSCRIPT}", transcript);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "x-goog-api-key": key,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0 },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    if (!res.ok) return null;

    const json = await res.json();
    let text = json.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return null;

    // Strip code fences
    text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
    const parsed = JSON.parse(text);

    if (!parsed.fields || !parsed.confidence) return null;

    return parsed;
  } catch {
    return null;
  }
}
