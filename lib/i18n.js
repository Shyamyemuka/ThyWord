// lib/i18n.js — phrases and labels from docs/APP_FLOW.md section 6

export const LANGUAGES = {
  "hi-IN": { code: "hi-IN", label: "हिंदी", bcp47: "hi" },
  "te-IN": { code: "te-IN", label: "తెలుగు", bcp47: "te" },
  "ta-IN": { code: "ta-IN", label: "தமிழ்", bcp47: "ta" },
  "kn-IN": { code: "kn-IN", label: "ಕನ್ನಡ", bcp47: "kn" },
  "en-IN": { code: "en-IN", label: "English", bcp47: "en" },
};

export const WELCOME = {
  en: "Press the big mic and tell us about your work, in your own language.",
  hi: "बड़ा माइक दबाइए और अपने काम के बारे में अपनी भाषा में बताइए।",
  te: "పెద్ద మైక్ నొక్కి, మీ పని గురించి మీ భాషలో చెప్పండి.",
  ta: "பெரிய மைக்கை அழுத்தி, உங்கள் வேலையைப் பற்றி உங்கள் மொழியில் சொல்லுங்கள்.",
  kn: "ದೊಡ್ಡ ಮೈಕ್ ಒತ್ತಿ, ನಿಮ್ಮ ಕೆಲಸದ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಹೇಳಿ.",
};

export const READBACK = {
  en: "{name}. {skills}, {years} years. {area}. {start} to {end}. {pay} rupees a month. Is this right?",
  hi: "{name}। {skills}, {years} साल। {area}। {start} से {end} बजे। महीने के {pay} रुपये। क्या यह सही है?",
  te: "{name}. {skills}, {years} సంవత్సరాలు. {area}. {start} నుండి {end} వరకు. నెలకు {pay} రూపాయలు. ఇది సరైనదేనా?",
  ta: "{name}. {skills}, {years} ஆண்டுகள். {area}. {start} முதல் {end} வரை. மாதத்திற்கு {pay} ரூபாய். இது சரியா?",
  kn: "{name}. {skills}, {years} ವರ್ಷಗಳು. {area}. {start} ರಿಂದ {end} ರವರೆಗೆ. ತಿಂಗಳಿಗೆ {pay} ರೂಪಾಯಿ. ಇದು ಸರಿಯೇ?",
};

export const PAY_UNIT_WORDS = {
  en: { month: "a month", day: "a day", hour: "an hour" },
  hi: { month: "महीने के", day: "दिन के", hour: "घंटे के" },
  te: { month: "నెలకు", day: "రోజుకు", hour: "గంటకు" },
  ta: { month: "மாதத்திற்கு", day: "நாளுக்கு", hour: "மணி நேரத்திற்கு" },
  kn: { month: "ತಿಂಗಳಿಗೆ", day: "ದಿನಕ್ಕೆ", hour: "ಗಂಟೆಗೆ" },
};

export const CARD_LABELS = {
  skills:       { en: "Skills",       hi: "कौशल",          te: "నైపుణ్యాలు",      ta: "திறன்கள்",          kn: "ಕೌಶಲ್ಯಗಳು" },
  experience:   { en: "Experience",   hi: "अनुभव",         te: "అనుభవం",          ta: "அனுபவம்",          kn: "ಅನುಭವ" },
  area:         { en: "Area",         hi: "इलाका",         te: "ప్రాంతం",          ta: "பகுதி",             kn: "ಪ್ರದೇಶ" },
  availability: { en: "Free time",    hi: "उपलब्ध समय",    te: "అందుబాటు సమయం",    ta: "கிடைக்கும் நேரம்",  kn: "ಲಭ್ಯ ಸಮಯ" },
  pay:          { en: "Pay",          hi: "वेतन",          te: "జీతం",             ta: "சம்பளம்",           kn: "ಸಂಬಳ" },
  references:   { en: "Spoken references", hi: "बोली गई सिफ़ारिशें", te: "మాటల్లో సిఫార్సులు", ta: "குரல் பரிந்துரைகள்", kn: "ಧ್ವನಿ ಶಿಫಾರಸುಗಳು" },
};

export const FIELD_QUESTIONS = {
  name: "What is your name?",
  skills: "What work do you do?",
  experienceYears: "How many years have you done this work?",
  area: "Which area do you work in?",
  availability: "Which days and hours are you free?",
  pay: "How much do you charge, and for what: a month, a day, or an hour?",
  phone: "What is your phone number? Say the ten digits.",
};

export const YES_WORDS = new Set([
  "yes", "haan", "han", "ha", "ji", "ji haan", "theek hai", "sahi", "sahi hai",
  "avunu", "sari", "aam", "ama", "houdu", "hauda",
  "हाँ", "हां", "ठीक", "सही", "అవును", "సరే", "ஆம்", "சரி", "ಹೌದು", "ಸರಿ",
]);

export const NO_WORDS = new Set([
  "no", "nahi", "nahin", "na", "galat", "kaadu", "kadu", "illa", "illai", "beda",
  "नहीं", "ना", "गलत", "కాదు", "లేదు", "இல்லை", "ಇಲ್ಲ", "ಬೇಡ",
]);

export const ERROR_MESSAGES = {
  too_short: "I could not hear you clearly. Please move somewhere quieter and try again.",
  mic_blocked: "The microphone is blocked. Tap the lock icon in the address bar and allow the microphone.",
  no_speech: "Voice recognition is not available in this browser. Please open this page in Chrome, or type below.",
  offline: "No internet. Your recording is saved and will be sent when you are back online.",
  otp_wrong: "That code is not right.",
  otp_locked: "Too many tries. Start again.",
  duplicate_ref: "You have already added a reference for this worker.",
  not_found: "We could not find this card.",
  ref_too_short: "That was too short. Please say a little more.",
};

export function getLangPrefix(languageCode) {
  if (!languageCode) return "en";
  return languageCode.split("-")[0] || "en";
}

export function t(table, languageCode) {
  const prefix = getLangPrefix(languageCode);
  return table[prefix] || table.en || "";
}

export function buildReadback(fields, languageCode) {
  const prefix = getLangPrefix(languageCode);
  let template = READBACK[prefix] || READBACK.en;
  const payAmount = fields.pay?.amount >= 10000
    ? fields.pay.amount.toLocaleString("en-IN")
    : String(fields.pay?.amount || 0);
  const payUnitWord = PAY_UNIT_WORDS[prefix]?.[fields.pay?.unit] || PAY_UNIT_WORDS.en[fields.pay?.unit || "month"];

  // Replace pay section with unit-aware wording
  template = template
    .replace("{name}", fields.name || "")
    .replace("{skills}", Array.isArray(fields.skills) ? fields.skills.join(", ") : "")
    .replace("{years}", String(fields.experienceYears || 0))
    .replace("{area}", fields.area || "")
    .replace("{start}", fields.availability?.start || "")
    .replace("{end}", fields.availability?.end || "")
    .replace(/\{pay\}\s*rupees a month/, `${payAmount} rupees ${payUnitWord}`)
    .replace(/\{pay\}\s*रुपये/, `${payAmount} रुपये`)
    .replace(/\{pay\}\s*రూపాయలు/, `${payAmount} రూపాయలు`)
    .replace(/\{pay\}\s*ரூபாய்/, `${payAmount} ரூபாய்`)
    .replace(/\{pay\}\s*ರೂಪಾಯಿ/, `${payAmount} ರೂಪಾಯಿ`)
    .replace("{pay}", payAmount);

  return template;
}
