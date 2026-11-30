// lib/validate.js — input validation for cards, references, phones
import { SKILLS_TAXONOMY } from "./config.js";

const SPOKEN_DIGIT_WORDS = {
  // English
  zero: "0", oh: "0", o: "0",
  one: "1", two: "2", three: "3", four: "4", five: "5",
  six: "6", seven: "7", eight: "8", nine: "9",
  // Hindi (Devanagari + transliterated)
  "शून्य": "0", "सिफर": "0", "ज़िरो": "0", shunya: "0",
  "एक": "1", ek: "1",
  "दो": "2", do: "2",
  "तीन": "3", teen: "3",
  "चार": "4", char: "4", chaar: "4",
  "पांच": "5", "पाँच": "5", paanch: "5", panch: "5",
  "छह": "6", "छः": "6", "छे": "6", che: "6", chhe: "6", chhah: "6",
  "सात": "7", saat: "7",
  "आठ": "8", aath: "8",
  "नौ": "9", nau: "9",
  // Telugu (script + transliterated)
  "సున్నా": "0", "సున్న": "0", sunna: "0",
  "ఒకటి": "1", "ఒక్కటి": "1", okati: "1", okkati: "1",
  "రెండు": "2", rendu: "2",
  "మూడు": "3", mudu: "3", moodu: "3",
  "నాలుగు": "4", naalugu: "4", nalugu: "4",
  "ఐదు": "5", "అయిదు": "5", aidu: "5", ayidu: "5",
  "ఆరు": "6", aaru: "6", aru: "6",
  "ఏడు": "7", edu: "7", yedu: "7",
  "ఎనిమిది": "8", enimidi: "8",
  "తొమ్మిది": "9", tommidi: "9", thommidi: "9",
  // Tamil (script + transliterated)
  "பூஜ்ஜியம்": "0", poojyam: "0",
  "ஒன்று": "1", ondru: "1", onnu: "1",
  "இரண்டு": "2", irandu: "2", rendu: "2",
  "மூன்று": "3", moondru: "3", moonu: "3",
  "நான்கு": "4", naangu: "4", naalu: "4",
  "ஐந்து": "5", aindhu: "5", anju: "5",
  "ஆறு": "6", aaru: "6",
  "ஏழு": "7", ezhu: "7",
  "எட்டு": "8", ettu: "8",
  "ஒன்பது": "9", onbadhu: "9",
  // Kannada (script + transliterated)
  "ಸೊನ್ನೆ": "0", sonne: "0",
  "ಒಂದು": "1", ondu: "1",
  "ಎರಡು": "2", eradu: "2",
  "ಮೂರು": "3", mooru: "3",
  "ನಾಲ್ಕು": "4", naalku: "4",
  "ಐದು": "5", aidu: "5",
  "ಆರು": "6", aaru: "6",
  "ಏಳು": "7", elu: "7",
  "ಎಂಟು": "8", entu: "8",
  "ಒಂಬತ್ತು": "9", ombattu: "9",
};

function toAsciiDigitsAndWords(raw) {
  if (!raw) return "";
  // 1. Convert native script digits (Devanagari, Telugu, Tamil, Kannada) to ASCII 0-9
  let s = String(raw).replace(/[०-९౦-౯௦-௯೦-೯]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0966 && code <= 0x096f) return String(code - 0x0966); // Devanagari
    if (code >= 0x0c66 && code <= 0x0c6f) return String(code - 0x0c66); // Telugu
    if (code >= 0x0be6 && code <= 0x0bef) return String(code - 0x0be6); // Tamil
    if (code >= 0x0ce6 && code <= 0x0cef) return String(code - 0x0ce6); // Kannada
    return ch;
  });

  // 2. If already has >= 10 ASCII digits, return directly
  if (s.replace(/\D/g, "").length >= 10) return s;

  // 3. Parse spoken digit words (including "double X" / "triple X")
  const tokens = s
    .toLowerCase()
    .replace(/[.,!?।\-_/]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  let out = "";
  let repeat = 1;
  for (const tok of tokens) {
    if (tok === "double" || tok === "డబుల్" || tok === "डबल") {
      repeat = 2;
      continue;
    }
    if (tok === "triple" || tok === "ట్రిపుల్" || tok === "ट्रिपल") {
      repeat = 3;
      continue;
    }
    if (/^\d+$/.test(tok)) {
      out += tok.repeat(repeat);
      repeat = 1;
    } else if (SPOKEN_DIGIT_WORDS[tok]) {
      out += SPOKEN_DIGIT_WORDS[tok].repeat(repeat);
      repeat = 1;
    } else {
      repeat = 1;
    }
  }
  return out || s;
}

export function normalizePhone(raw) {
  if (!raw) return null;
  const converted = toAsciiDigitsAndWords(raw);
  // Normalize Indian phone numbers: strip non-digits; use the last 10 digits when length >= 10
  const digits = converted.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const last10 = digits.slice(-10);
  if (/^[6-9]\d{9}$/.test(last10)) return last10;
  return null;
}

export function validateCard(body) {
  const errors = [];
  if (!body.name || typeof body.name !== "string" || body.name.trim().length < 1 || body.name.trim().length > 60) {
    errors.push("name must be 1 to 60 characters");
  }
  if (!Array.isArray(body.skills) || body.skills.length < 1 || body.skills.length > 5) {
    errors.push("skills must have 1 to 5 items");
  } else {
    for (const s of body.skills) {
      if (!SKILLS_TAXONOMY.includes(s)) errors.push(`skill "${s}" is not in the taxonomy`);
    }
  }
  if (body.experienceYears == null || !Number.isInteger(body.experienceYears) || body.experienceYears < 0 || body.experienceYears > 60) {
    errors.push("experienceYears must be an integer 0 to 60");
  }
  if (!body.area || typeof body.area !== "string" || body.area.trim().length < 1 || body.area.trim().length > 60) {
    errors.push("area must be 1 to 60 characters");
  }
  if (!body.availability || typeof body.availability !== "object") {
    errors.push("availability is required");
  } else {
    const { start, end } = body.availability;
    if (!start || !end || !/^\d{2}:\d{2}$/.test(start) || !/^\d{2}:\d{2}$/.test(end)) {
      errors.push("availability.start and end must be HH:MM");
    }
  }
  if (!body.pay || typeof body.pay !== "object") {
    errors.push("pay is required");
  } else {
    if (!Number.isInteger(body.pay.amount) || body.pay.amount < 100 || body.pay.amount > 1000000) {
      errors.push("pay.amount must be an integer 100 to 1,000,000");
    }
    if (!["month", "day", "hour"].includes(body.pay.unit)) {
      errors.push("pay.unit must be month, day or hour");
    }
  }
  const phone = normalizePhone(body.phone);
  if (!phone) {
    errors.push("phone must be 10 digits starting 6 to 9");
  }
  const validLangs = ["hi-IN", "te-IN", "ta-IN", "kn-IN", "en-IN"];
  if (!validLangs.includes(body.languageCode)) {
    errors.push("languageCode must be one of " + validLangs.join(", "));
  }
  return { valid: errors.length === 0, errors, phone };
}

export function validateReference(fields) {
  const errors = [];
  if (!fields.reviewerName || typeof fields.reviewerName !== "string" || fields.reviewerName.trim().length < 1 || fields.reviewerName.trim().length > 60) {
    errors.push("reviewerName is required (1 to 60 characters)");
  }
  if (!fields.employerLocality || typeof fields.employerLocality !== "string" || fields.employerLocality.trim().length < 1 || fields.employerLocality.trim().length > 60) {
    errors.push("city is required (1 to 60 characters)");
  }
  const r = Number(fields.rating);
  if (!Number.isFinite(r) || r < 1 || r > 5 || Math.round(r * 2) !== r * 2) {
    errors.push("rating must be between 1 and 5 in 0.5 steps");
  }
  const dur = Number(fields.durationS);
  if (!Number.isFinite(dur) || dur < 5 || dur > 20) {
    errors.push("durationS must be 5 to 20");
  }
  if (fields.monthsWorked != null && fields.monthsWorked !== "") {
    const m = Number(fields.monthsWorked);
    if (!Number.isInteger(m) || m < 1 || m > 600) {
      errors.push("monthsWorked must be an integer 1 to 600");
    }
  }
  return { valid: errors.length === 0, errors };
}
