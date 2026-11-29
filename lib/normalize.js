// lib/normalize.js — number, time, pay unit, phone normalisation

export function normalizeTime(start, end, context = "") {
  let sh = parseInt(start, 10);
  let sm = 0;
  let eh = parseInt(end, 10);
  let em = 0;

  if (typeof start === "string" && start.includes(":")) {
    const [h, m] = start.split(":");
    sh = parseInt(h, 10);
    sm = parseInt(m, 10) || 0;
  }
  if (typeof end === "string" && end.includes(":")) {
    const [h, m] = end.split(":");
    eh = parseInt(h, 10);
    em = parseInt(m, 10) || 0;
  }

  const morningWords = /subah|savere|morning|\bam\b|udayam|सुबह|ఉదయం|காலை|ಬೆಳಿಗ್ಗೆ/iu;
  const eveningWords = /shaam|sham|evening|afternoon|dopahar|\bpm\b|sayantram|शाम|दोपहर|సాయంత్రం|மாலை|ಸಂಜೆ/iu;

  if (eveningWords.test(context) && !morningWords.test(context)) {
    if (sh < 12) sh += 12;
    if (eh < 12) eh += 12;
  } else if (eh <= sh && !morningWords.test(context)) {
    eh += 12;
  }

  if (sh > 23 || eh > 23 || sh >= eh) return null;

  const pad = (n) => String(n).padStart(2, "0");
  return { start: `${pad(sh)}:${pad(sm)}`, end: `${pad(eh)}:${pad(em)}` };
}

export function normalizePayUnit(text) {
  const monthRe = /mahina|mahine|month|monthly|nelaku|nela|महीना|महीने|నెలకు|నెల|மாதம்|மாதத்திற்கு|ತಿಂಗಳಿಗೆ|ತಿಂಗಳು/iu;
  const dayRe = /\bdin\b|\broz\b|daily|\bday\b|rojuku|\broju\b|दिन|రోజుకు|நாள்|ದಿನ/iu;
  const hourRe = /ghanta|ghante|\bhours?\b|\bhr\b|ganta|gantaku|घंटा|घंटे|గంట|மணி|ಗಂಟೆ/iu;

  if (dayRe.test(text)) return "day";
  if (hourRe.test(text)) return "hour";
  if (monthRe.test(text)) return "month";
  return "month"; // default
}

export function normalizePhoneDigits(raw) {
  if (!raw) return null;
  let d = String(raw).replace(/[\s\-()]/g, "");
  if (d.startsWith("+91")) d = d.slice(3);
  else if (d.startsWith("91") && d.length === 12) d = d.slice(2);
  if (d.startsWith("0") && d.length === 11) d = d.slice(1);
  if (/^[6-9]\d{9}$/.test(d)) return d;
  return null;
}

export function formatPay(amount, unit) {
  const formatted = amount >= 10000 ? amount.toLocaleString("en-IN") : String(amount);
  const unitLabels = { month: "month", day: "day", hour: "hour" };
  return `₹${formatted} / ${unitLabels[unit] || unit}`;
}

export function formatTime24to12(time24) {
  if (!time24) return "";
  const [h, m] = time24.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
}
