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
  experience:   { en: "Experience",   hi: "अनुभव",         te: "అనుಭవం",          ta: "அனுபவம்",          kn: "ಅನುಭವ" },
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

export const FIELD_QUESTIONS_I18N = {
  name: {
    en: "What is your name?",
    hi: "आपका नाम क्या है?",
    te: "మీ పేరు ఏమిటి?",
    ta: "உங்கள் பெயர் என்ன?",
    kn: "ನಿಮ್ಮ ಹೆಸರು ಏನು?",
  },
  skills: {
    en: "What work do you do?",
    hi: "आप क्या काम करते हैं?",
    te: "మీరు ఏ పని చేస్తారు?",
    ta: "நீங்கள் என்ன வேலை செய்கிறீர்கள்?",
    kn: "ನೀವು ಯಾವ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?",
  },
  experienceYears: {
    en: "How many years have you done this work?",
    hi: "आपने यह काम कितने साल किया है?",
    te: "మీరు ఈ పనిని ఎన్ని సంవత్సరాలుగా చేస్తున్నారు?",
    ta: "இந்த வேலையை எத்தனை வருடங்களாக செய்கிறீர்கள்?",
    kn: "ನೀವು ಈ ಕೆಲಸವನ್ನು ಎಷ್ಟು ವರ್ಷಗಳಿಂದ ಮಾಡುತ್ತಿದ್ದೀರಿ?",
  },
  area: {
    en: "Which area do you work in?",
    hi: "आप किस इलाके में काम करते हैं?",
    te: "మీరు ఏ ప్రాంతంలో పని చేస్తారు?",
    ta: "நீங்கள் எந்த பகுதியில் வேலை செய்கிறீர்கள்?",
    kn: "ನೀವು ಯಾವ ಪ್ರದೇಶದಲ್ಲಿ ಕೆಲಸ ಮಾಡುತ್ತೀರಿ?",
  },
  availability: {
    en: "Which days and hours are you free?",
    hi: "आप किस दिन और किस समय उपलब्ध हैं?",
    te: "మీరు ఏ రోజులు మరియు ఏ సమయాల్లో అందుబాటులో ఉంటారు?",
    ta: "நீங்கள் எந்த நாட்களில் மற்றும் எந்த நேரத்தில் கிடைப்பீர்கள்?",
    kn: "ನೀವು ಯಾವ ದಿನಗಳಲ್ಲಿ ಮತ್ತು ಸಮಯದಲ್ಲಿ ಲಭ್ಯವಿರುತ್ತೀರಿ?",
  },
  pay: {
    en: "How much do you charge, and for what: a month, a day, or an hour?",
    hi: "आप कितना वेतन लेते हैं? महीने के, दिन के, या घंटे के?",
    te: "మీరు ఎంత జీతం తీసుకుంటారు? నెలకు, రోజుకు, లేదా గంటకు చెప్పండి.",
    ta: "நீங்கள் எவ்வளவு சம்பளம் வாங்குகிறீர்கள்? மாதம், நாள் அல்லது மணி நேரத்திற்கு சொல்லுங்கள்.",
    kn: "ನೀವು ಎಷ್ಟು ಸಂಬಳ ತೆಗೆದುಕೊಳ್ಳುತ್ತೀರಿ? ತಿಂಗಳಿಗೆ, ದಿನಕ್ಕೆ ಅಥವಾ ಗಂಟೆಗೆ ಹೇಳಿ.",
  },
  phone: {
    en: "What is your phone number? Say the ten digits.",
    hi: "आपका फ़ोन नंबर क्या है? दस अंक बोलें।",
    te: "మీ ఫోన్ నంబర్ ఏమిటి? పది అంకెలు చెప్పండి.",
    ta: "உங்கள் தொலைபேசி எண் என்ன? பத்து இலக்கங்களைச் சொல்லுங்கள்.",
    kn: "ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ ಏನು? ಹತ್ತು ಅಂಕಿಗಳನ್ನು ಹೇಳಿ.",
  },
};

export const FLOW_MESSAGES = {
  which_part_wrong: {
    en: "Which part is wrong?",
    hi: "कौन सा हिस्सा गलत है?",
    te: "ఏ భాగం తప్పుగా ఉంది?",
    ta: "எந்தப் பகுதி தவறாக உள்ளது?",
    kn: "ಯಾವ ಭಾಗ ತಪ್ಪಾಗಿದೆ?",
  },
  say_yes_or_no: {
    en: "Please say Yes or No, or tap a button.",
    hi: "कृपया हाँ या नहीं बोलें, या नीचे बटन दबाएं।",
    te: "దయచేసి అవును లేదా కాదు అని చెప్పండి, లేదా క్రింది బటన్ నొక్కండి.",
    ta: "ஆம் அல்லது இல்லை என்று சொல்லவும், அல்லது கீழே உள்ள பொத்தானை அழுத்தவும்.",
    kn: "ದಯವಿಟ್ಟು ಹೌದು ಅಥವಾ ಇಲ್ಲ ಎಂದು ಹೇಳಿ, ಅಥವಾ ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿರಿ.",
  },
  tap_yes_or_no: {
    en: "Please tap Yes or No below.",
    hi: "कृपया नीचे हाँ या नहीं दबाएं।",
    te: "దయచేసి క్రింద అవును లేదా కాదు నొక్కండి.",
    ta: "கீழே ஆம் அல்லது இல்லை என்பதைத் தட்டவும்.",
    kn: "ದಯವಿಟ್ಟು ಕೆಳಗೆ ಹೌದು ಅಥವಾ ಇಲ್ಲ ಒತ್ತಿರಿ.",
  },
  card_ready: {
    en: "Your card is ready.",
    hi: "आपका कार्ड तैयार है।",
    te: "మీ కార్డ్ సిద్ధంగా ఉంది.",
    ta: "உங்கள் கார்டு தயாராக உள்ளது.",
    kn: "ನಿಮ್ಮ ಕಾರ್ಡ್ ಸಿದ್ಧವಾಗಿದೆ.",
  },
  confirm_pay: {
    en: "Did you say {amount} rupees?",
    hi: "क्या आपने {amount} रुपये कहा?",
    te: "మీరు {amount} రూపాయలు అని చెప్పారా?",
    ta: "நீங்கள் {amount} ரூபாய் என்று சொன்னீர்களா?",
    kn: "ನೀವು {amount} ರೂಪಾಯಿ ಎಂದು ಹೇಳಿದಿರಾ?",
  },
};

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

export const ERROR_MESSAGES_I18N = {
  too_short: {
    en: "I could not hear you clearly. Please move somewhere quieter and try again.",
    hi: "आपकी आवाज़ साफ नहीं सुनाई दी। कृपया शांत जगह पर जाकर फिर से प्रयास करें।",
    te: "మీ మాట స్పష్టంగా వినిపించలేదు. దయచేసి నిశ్శబ్దంగా ఉన్న చోటికి వెళ్లి మళ్లీ ప్రయత్నించండి.",
    ta: "உங்கள் குரல் தெளிவாகக் கேட்கவில்லை. அமைதியான இடத்திற்குச் சென்று மீண்டும் முயற்சிக்கவும்.",
    kn: "ನಿಮ್ಮ ಧ್ವನಿ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಶಾಂತವಾದ ಸ್ಥಳಕ್ಕೆ ಹೋಗಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.",
  },
  mic_blocked: {
    en: "The microphone is blocked. Tap the lock icon in the address bar and allow the microphone.",
    hi: "माइक्रोफ़ोन बंद है। कृपया एड्रेस बार में लॉक आइकन पर टैप करके अनुमति दें।",
    te: "మైక్రోఫోన్ బ్లాక్ చేయబడింది. అడ్రస్ బార్‌లోని లాక్ ఐకాన్ నొక్కి మైక్రోఫోన్‌కు అనుమతి ఇవ్వండి.",
    ta: "மைக்ரோஃபோன் தடுக்கப்பட்டுள்ளது. உலாவியில் மைக்ரோஃபோனை அனுமதிக்கவும்.",
    kn: "ಮೈಕ್ರೋಫೋನ್ ನಿರ್ಬಂಧಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನೀಡಿ.",
  },
  could_not_transcribe: {
    en: "Could not transcribe that recording. Please speak clearly or type what you said below.",
    hi: "रिकॉर्डिंग समझ नहीं आई। कृपया साफ बोलें या नीचे लिखें।",
    te: "ఆ రికార్డింగ్‌ను అర్థం చేసుకోలేకపోయాము. దయచేసి స్పష్టంగా మాట్లాడండి లేదా క్రింద టైప్ చేయండి.",
    ta: "பதிவைப் புரிந்துகொள்ள முடியவில்லை. தெளிவாகப் பேசவும் அல்லது கீழே தட்டச்சு செய்யவும்.",
    kn: "ರೆಕಾರ್ಡಿಂಗ್ ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
  },
  could_not_extract: {
    en: "Could not extract details from that sentence. Please try speaking again.",
    hi: "उस वाक्य से विवरण नहीं मिल सका। कृपया फिर से बोलें।",
    te: "ఆ వాక్యం నుండి వివరాలు తీసుకోలేకపోయాము. దయచేసి మళ్లీ మాట్లాడండి.",
    ta: "அந்த வாக்கியத்திலிருந்து விவரங்களை எடுக்க முடியவில்லை. மீண்டும் பேசவும்.",
    kn: "ಆ ವಾಕ್ಯದಿಂದ ವಿವರಗಳನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಮಾತನಾಡಿ.",
  },
  could_not_hear: {
    en: "Could not hear that. Please type below.",
    hi: "सुनाई नहीं दिया। कृपया नीचे लिखें।",
    te: "వినిపించలేదు. దయచేసి క్రింద టైప్ చేయండి.",
    ta: "கேட்கவில்லை. தயவுசெய்து கீழே தட்டச்சு செய்யவும்.",
    kn: "ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
  },
  could_not_process: {
    en: "Could not process voice. Please type below.",
    hi: "आवाज़ प्रोसेस नहीं हो सकी। कृपया नीचे लिखें।",
    te: "మాటను ప్రాసెస్ చేయలేకపోయాము. దయచేసి క్రింద టైప్ చేయండి.",
    ta: "குரலைச் செயலாக்க முடியவில்லை. கீழே தட்டச்சு செய்யவும்.",
    kn: "ಧ್ವನಿಯನ್ನು ಪ್ರಕ್ರಿಯೆಗೊಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
  },
  offline: {
    en: "No internet. Your recording is saved and will be sent when you are back online.",
    hi: "इंटरनेट नहीं है। कृपया कनेक्शन जांचें।",
    te: "ఇంటర్నెట్ లేదు. దయచేసి కనెక్షన్ తనిఖీ చేయండి.",
    ta: "இணையம் இல்லை. இணைப்பைச் சரிபார்க்கவும்.",
    kn: "ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ.",
  },
  no_speech: {
    en: ERROR_MESSAGES.no_speech,
    hi: "इस ब्राउज़र में वॉइस पहचान उपलब्ध नहीं है। कृपया नीचे लिखें।",
    te: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు అందుబాటులో లేదు. దయచేసి క్రింద టైప్ చేయండి.",
    ta: "இந்த உலாவியில் குரல் அங்கீகாரம் இல்லை. கீழே தட்டச்சு செய்யவும்.",
    kn: "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಲಭ್ಯವಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.",
  },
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

export function getLangPrefix(languageCode) {
  if (!languageCode) return "en";
  return languageCode.split("-")[0] || "en";
}

export function t(table, languageCode) {
  const prefix = getLangPrefix(languageCode);
  return table[prefix] || table.en || "";
}

export function tFieldQuestion(fieldKey, languageCode, lowConfidence = false, currentValue = null) {
  const prefix = getLangPrefix(languageCode);
  if (lowConfidence && fieldKey === "pay" && currentValue?.amount) {
    const template = FLOW_MESSAGES.confirm_pay[prefix] || FLOW_MESSAGES.confirm_pay.en;
    return template.replace("{amount}", currentValue.amount.toLocaleString("en-IN"));
  }
  const entry = FIELD_QUESTIONS_I18N[fieldKey];
  if (entry) return entry[prefix] || entry.en;
  return FIELD_QUESTIONS[fieldKey] || `Please enter ${fieldKey}`;
}

export function tError(key, languageCode) {
  const prefix = getLangPrefix(languageCode);
  const entry = ERROR_MESSAGES_I18N[key];
  if (entry) return entry[prefix] || entry.en;
  return ERROR_MESSAGES[key] || "";
}

export function tFlow(key, languageCode) {
  const prefix = getLangPrefix(languageCode);
  const entry = FLOW_MESSAGES[key];
  if (entry) return entry[prefix] || entry.en;
  return "";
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
