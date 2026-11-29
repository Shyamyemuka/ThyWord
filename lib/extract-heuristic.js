// Rule-based field extractor. No dependencies, no network, no keys.
// Copy to lib/extract-heuristic.js. Tested against docs/TEST_SCENARIOS.md (see extract-heuristic.test.mjs).

const SKILL_RULES = [
  ["Cooking", /\b(cook|cooking|khana|khaana|rasoi|vanta|vantalu|samayal|adige|chef)\b|खाना|रसोई|వంట|சமையல்|ಅಡುಗೆ/iu],
  ["Driving", /\b(driver|driving|drive|gaadi|gadi)\b|ड्राइवर|డ్రైవర్|ஓட்டுநர்|ಡ್ರೈವರ್/iu],
  ["Tailoring", /\b(tailor|tailoring|silai|darzi|stitching)\b|सिलाई|दर्जी|టైలర్|కుట్టు|தையல்|ಹೊಲಿಗೆ/iu],
  ["Cleaning", /\b(clean|cleaning|jhadu|jhaadu|safai|sweeping|mopping|maid)\b|सफाई|झाड़ू|శుభ్రం|ಸ್ವಚ್ಛ/iu],
  ["Childcare", /\b(babysit|babysitting|nanny|childcare|bachon)\b|बच्चों/iu],
  ["Elder care", /\b(elder care|eldercare|patient care|attender)\b/iu],
  ["Laundry", /\b(laundry|kapde|dhobi|ironing)\b|कपड़े/iu],
  ["Gardening", /\b(garden|gardening|gardener|mali)\b|माली/iu],
  ["Teaching", /\b(teacher|teaching|professor|lecturer|faculty|school)\b/iu],
  ["Tutoring", /\b(tutor|tutoring|tuition|coaching|mentor)\b/iu],
  ["Software Engineer", /\b(software engineer|software developer|sde|full.?stack|frontend|backend|web developer|app developer)\b/iu],
  ["Hardware Engineer", /\b(hardware engineer|embedded|vlsi|pcb|electronics engineer)\b/iu],
  ["Engineer", /\b(engineer|engineering|b\.?tech|b\.?e\.?)\b/iu],
  ["AI / Data", /\b(ai|artificial intelligence|machine learning|ml|data science|data analyst|genai)\b/iu],
  ["MBA / Management", /\b(mba|management|marketing|finance|hr|operations|business)\b/iu],
  ["MCA / IT", /\b(mca|bca|it support|sysadmin|system admin|network)\b/iu],
  ["Content / Design", /\b(content|writer|writing|designer|ui\/ux|graphic design|video edit)\b/iu],
];

const NAME_RE = /(?:mera naam|mera nam|my name is|name is|na peru|peru|naam|मेरा नाम|नाम|నా పేరు|పేరు|என் பெயர்|பெயர்|ನನ್ನ ಹೆಸರು|ಹೆಸರು)\s+([^\s,.;:!?।]+)/iu;
const EXP_RE = /(\d{1,2})\s*\+?\s*(?:saal|sal|saalon|years?|yrs?|yr|ella|ellu|varshalu|varsham|samvatsaralu|aandu|andugal|varsha|varshagalu|वर्ष|साल|సంవత్సరా[లా]?|ఏళ్ళు|ఏళ్ల|ஆண்டு|வருடம்|ವರ್ಷ)/iu;
const RANGE_RE = /(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?\s*(?:se|to|till|until|-|–|nundi|nunchi|से|నుండి|నుంచి|முதல்|ರಿಂದ)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)?/iu;
const MORNING_RE = /(subah|savere|morning|\bam\b|udayam|सुबह|ఉదయం|காலை|ಬೆಳಿಗ್ಗೆ)/iu;
const EVENING_RE = /(shaam|sham|evening|afternoon|dopahar|\bpm\b|sayantram|madhyahnam|शाम|दोपहर|సాయంత్రం|మధ్యాహ్నం|மாலை|ಸಂಜೆ)/iu;
const NUMBER_RE = /\d[\d,]*/g;
const CURRENCY_RE = /(rupees?|rupaye|rupaiye|rupayalu|rupai|rs\.?|₹|रुपये|रुपए|రూపాయలు|ரூபாய்|ರೂಪಾಯಿ)/iu;
const MONTH_RE = /(mahina|mahine|month|monthly|nelaku|nela|महीना|महीने|నెలకు|నెల|மாதம்|மாதத்திற்கு|ತಿಂಗಳಿಗೆ|ತಿಂಗಳು)/iu;
const DAY_RE = /(\bdin\b|\broz\b|daily|\bday\b|rojuku|\broju\b|दिन|रोज़|रोज|రోజుకు|రోజు|நாள்|ದಿನ)/iu;
const HOUR_RE = /(ghanta|ghante|\bhours?\b|\bhr\b|ganta|gantaku|घंटा|घंटे|గంట|மணி|ಗಂಟೆ)/iu;
const AREA_RE = /([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?)\s+(?:mein|me|main|lo|la|में)(?![A-Za-z])/u;
const AREA_NEAR_RE = /\b(?:near|in|at)\s+([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?)/u;

const pad = (n) => String(n).padStart(2, "0");
const around = (text, start, end, before, after) =>
  text.slice(Math.max(0, start - before), Math.min(text.length, end + after));

function findSkills(text) {
  return SKILL_RULES.filter(([, re]) => re.test(text)).map(([name]) => name).slice(0, 5);
}

function findName(text) {
  const m = text.match(NAME_RE);
  if (!m) return null;
  const raw = m[1].trim();
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

function findExperience(text) {
  const m = text.match(EXP_RE);
  return m ? Number(m[1]) : null;
}

function findArea(text) {
  const a = text.match(AREA_RE);
  if (a) return a[1].trim();
  const b = text.match(AREA_NEAR_RE);
  return b ? b[1].trim() : null;
}

function applyMeridiem(hour, period) {
  if (!period) return hour;
  const p = period.toLowerCase().replace(/\./g, "");
  if (p === "pm" && hour < 12) return hour + 12;
  if (p === "am" && hour === 12) return 0;
  return hour;
}

function findAvailability(text) {
  const m = RANGE_RE.exec(text);
  if (!m) return null;
  let sh = Number(m[1]);
  const sm = m[2] ? Number(m[2]) : 0;
  const startPeriod = m[3] || "";
  let eh = Number(m[4]);
  const em = m[5] ? Number(m[5]) : 0;
  const endPeriod = m[6] || "";
  if (sh > 23 || eh > 23) return null;

  if (startPeriod || endPeriod) {
    sh = applyMeridiem(sh, startPeriod);
    eh = applyMeridiem(eh, endPeriod || (eh <= sh ? "pm" : ""));
  } else {
    const nearby = around(text, m.index, m.index + m[0].length, 25, 15);
    const evening = EVENING_RE.test(nearby);
    const morning = MORNING_RE.test(nearby);
    if (evening && !morning) {
      if (sh < 12) sh += 12;
      if (eh < 12) eh += 12;
    } else if (eh <= sh) {
      eh += 12;
    }
  }
  if (eh > 23 || sh >= eh) return null;
  return { days: [], start: `${pad(sh)}:${pad(sm)}`, end: `${pad(eh)}:${pad(em)}` };
}

function findPay(text) {
  const candidates = [];
  for (const m of text.matchAll(NUMBER_RE)) {
    const value = Number(m[0].replace(/,/g, ""));
    if (!Number.isFinite(value) || value < 100 || value > 1000000) continue;
    const start = m.index;
    const end = start + m[0].length;
    const right = text.slice(end, end + 20);
    const left = text.slice(Math.max(0, start - 12), start);
    const windowText = around(text, start, end, 25, 25);
    const hasCurrency = CURRENCY_RE.test(right) || /(₹|rs\.?)\s*$/iu.test(left);
    const hasUnit = MONTH_RE.test(windowText) || DAY_RE.test(windowText) || HOUR_RE.test(windowText);
    if (hasCurrency || hasUnit) candidates.push({ value, windowText });
  }
  if (!candidates.length) return null;
  const last = candidates[candidates.length - 1];
  let unit = "month";
  if (MONTH_RE.test(last.windowText)) unit = "month";
  else if (DAY_RE.test(last.windowText)) unit = "day";
  else if (HOUR_RE.test(last.windowText)) unit = "hour";
  return { amount: last.value, unit };
}

const PHONE_SPACED_RE = /(?<!\d)(?:\+?91[\s-]?)?0?[6-9](?:[\s-]?\d){9}(?!\d)/g;

function stripPhones(text) {
  return text.replace(PHONE_SPACED_RE, " ");
}

function findPhone(text) {
  const squeezed = text.replace(/(\d)[\s-]+(?=\d)/g, "$1");
  const m = squeezed.match(/(?<!\d)(?:\+?91)?0?([6-9]\d{9})(?!\d)/);
  return m ? m[1] : null;
}

export function extractHeuristic(transcript) {
  const text = String(transcript || "").trim();
  const skills = findSkills(text);
  const fields = {
    name: findName(text),
    skills: skills.length ? skills : null,
    experienceYears: findExperience(text),
    area: findArea(text),
    availability: findAvailability(text),
    pay: findPay(stripPhones(text)),
    phone: findPhone(text),
  };
  const score = { name: 0.9, skills: 0.9, experienceYears: 0.9, area: 0.85, availability: 0.85, pay: 0.85, phone: 0.95 };
  const confidence = {};
  const missing = [];
  for (const key of Object.keys(fields)) {
    const found = fields[key] !== null && fields[key] !== undefined;
    confidence[key] = found ? score[key] : 0;
    if (!found) missing.push(key);
  }
  return { fields, confidence, missing, lowConfidence: [] };
}
