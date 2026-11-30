// lib/i18n.js — phrases and labels from docs/APP_FLOW.md section 6

export const LANGUAGES = {
  "hi-IN": { code: "hi-IN", label: "हिंदी", bcp47: "hi" },
  "te-IN": { code: "te-IN", label: "తెలుగు", bcp47: "te" },
  "ta-IN": { code: "ta-IN", label: "தமிழ்", bcp47: "ta" },
  "kn-IN": { code: "kn-IN", label: "ಕನ್ನಡ", bcp47: "kn" },
  "en-IN": { code: "en-IN", label: "English", bcp47: "en" },
};

export const WELCOME = {
  en: "Press the mic and tell us about your work, in your own language.",
  hi: "माइक दबाइए और अपने काम के बारे में अपनी भाषा में बताइए।",
  te: "మైక్ నొక్కి, మీ పని గురించి మీ భాషలో చెప్పండి.",
  ta: "மைக்கை அழுத்தி, உங்கள் வேலையைப் பற்றி உங்கள் மொழியில் சொல்லுங்கள்.",
  kn: "ಮೈಕ್ ಒತ್ತಿ, ನಿಮ್ಮ ಕೆಲಸದ ಬಗ್ಗೆ ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿ ಹೇಳಿ.",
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

export const REF_MESSAGES = {
  header_for: {
    en: "Add a spoken reference for {name}",
    hi: "{name} के लिए अपनी राय और रेटिंग जोड़ें",
    te: "{name} కోసం మీ అభిప్రాయం మరియు రేటింగ్ జోడించండి",
    ta: "{name} க்கான உங்கள் கருத்து மற்றும் மதிப்பீட்டைச் சேர்க்கவும்",
    kn: "{name} ಅವರಿಗಾಗಿ ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ಮತ್ತು ರೇಟಿಂಗ್ ಸೇರಿಸಿ",
  },
  your_name: {
    en: "Your name",
    hi: "आपका नाम",
    te: "మీ పేరు",
    ta: "உங்கள் பெயர்",
    kn: "ನಿಮ್ಮ ಹೆಸರು",
  },
  your_city: {
    en: "Your city",
    hi: "आपका शहर",
    te: "మీ నగరం / ప్రాంతం",
    ta: "உங்கள் நகரம்",
    kn: "ನಿಮ್ಮ ನಗರ",
  },
  your_phone: {
    en: "Your phone number (10 digits)",
    hi: "आपका फ़ोन नंबर (10 अंक)",
    te: "మీ ఫోన్ నంబర్ (10 అంకెలు)",
    ta: "உங்கள் தொலைபேசி எண் (10 இலக்கங்கள்)",
    kn: "ನಿಮ್ಮ ಫೋನ್ ಸಂಖ್ಯೆ (10 ಅಂಕಿಗಳು)",
  },
  privacy_note: {
    en: "Your number is verified via code and never shown publicly.",
    hi: "आपका नंबर कोड से सत्यापित किया जाता है और सार्वजनिक रूप से नहीं दिखाया जाता।",
    te: "మీ నంబర్ కోడ్ ద్వారా నిర్ధారించబడుతుంది మరియు బహిరంగంగా చూపబడదు.",
    ta: "உங்கள் எண் குறியீடு மூலம் சரிபார்க்கப்படும், பொதுவில் காட்டப்படாது.",
    kn: "ನಿಮ್ಮ ಸಂಖ್ಯೆಯನ್ನು ಕೋಡ್ ಮೂಲಕ ಪರಿಶೀಲಿಸಲಾಗುತ್ತದೆ ಮತ್ತು ಸಾರ್ವಜನಿಕವಾಗಿ ತೋರಿಸಲಾಗುವುದಿಲ್ಲ.",
  },
  send_code: {
    en: "Send verification code",
    hi: "सत्यापन कोड भेजें",
    te: "ధృవీకరణ కోడ్ పంపండి",
    ta: "சரிபார்ப்புக் குறியீட்டை அனுப்புக",
    kn: "ಪರಿಶೀಲನಾ ಕೋಡ್ ಕಳುಹಿಸಿ",
  },
  enter_code: {
    en: "Enter 4-digit code",
    hi: "4-अंकों का कोड दर्ज करें",
    te: "4-అంకెల కోడ్ నమోదు చేయండి",
    ta: "4-இலக்க குறியீட்டை உள்ளிடவும்",
    kn: "4-ಅಂಕಿಯ ಕೋಡ್ ನಮೂದಿಸಿ",
  },
  continue_btn: {
    en: "Continue",
    hi: "आगे बढ़ें",
    te: "కొనసాగించండి",
    ta: "தொடரவும்",
    kn: "ಮುಂದುವರಿಸಿ",
  },
  change_number: {
    en: "Change number",
    hi: "नंबर बदलें",
    te: "నంబర్ మార్చండి",
    ta: "எண்ணை மாற்றவும்",
    kn: "ಸಂಖ್ಯೆ ಬದಲಾಯಿಸಿ",
  },
  rate_worker: {
    en: "Rate {name} (1.0 to 5.0 stars)",
    hi: "{name} को रेटिंग दें (1.0 से 5.0 स्टार)",
    te: "{name} కు రేటింగ్ ఇవ్వండి (1.0 నుండి 5.0 స్టార్లు)",
    ta: "{name} க்கு மதிப்பீடு வழங்கவும் (1.0 முதல் 5.0 நட்சத்திரங்கள்)",
    kn: "{name} ಅವರಿಗೆ ರೇಟಿಂಗ್ ನೀಡಿ (1.0 ರಿಂದ 5.0 ಸ್ಟಾರ್‌ಗಳು)",
  },
  spoken_prompt: {
    en: "Tell us your area, how long {name} worked for you, and whether you recommend them.",
    hi: "बताइए आप किस क्षेत्र में हैं, {name} ने आपके साथ कितने समय काम किया, और क्या आप उनकी सिफ़ारिश करते हैं।",
    te: "మీ ప్రాంతం, {name} మీ వద్ద ఎంతకాలం పనిచేశారో మరియు మీరు వారిని సిఫార్సు చేస్తున్నారో చెప్పండి.",
    ta: "உங்கள் பகுதி, {name} உங்களிடம் எவ்வளவு காலம் வேலை செய்தார்கள், மேலும் அவர்களைப் பரிந்துரைக்கிறீர்களா என்று சொல்லுங்கள்.",
    kn: "ನಿಮ್ಮ ಪ್ರದೇಶ, {name} ನಿಮ್ಮಲ್ಲಿ ಎಷ್ಟು ಕಾಲ ಕೆಲಸ ಮಾಡಿದರು ಮತ್ತು ನೀವು ಅವರನ್ನು ಶಿಫಾರಸು ಮಾಡುತ್ತೀರಾ ಎಂದು ತಿಳಿಸಿ.",
  },
  speak_hint: {
    en: "Speak for 5 to 20 seconds.",
    hi: "5 से 20 सेकंड तक बोलें।",
    te: "5 నుండి 20 సెకన్ల పాటు మాట్లాడండి.",
    ta: "5 முதல் 20 வினாடிகள் பேசவும்.",
    kn: "5 ರಿಂದ 20 ಸೆಕೆಂಡುಗಳ ಕಾಲ ಮಾತನಾಡಿ.",
  },
  tap_to_record: {
    en: "Tap to record spoken review",
    hi: "बोलकर समीक्षा रिकॉर्ड करने के लिए टैप करें",
    te: "మీ సమీక్షను రికార్డ్ చేయడానికి నొక్కండి",
    ta: "உங்கள் கருத்தை பதிவு செய்ய தட்டவும்",
    kn: "ನಿಮ್ಮ ವಿಮರ್ಶೆಯನ್ನು ರೆಕಾರ್ಡ್ ಮಾಡಲು ಒತ್ತಿರಿ",
  },
  review_title: {
    en: "Review your rating & spoken reference",
    hi: "अपनी रेटिंग और बोली गई समीक्षा जांचें",
    te: "మీ రేటింగ్ మరియు సమీక్షను పరిశీలించండి",
    ta: "உங்கள் மதிப்பீடு மற்றும் கருத்தைச் சரிபார்க்கவும்",
    kn: "ನಿಮ್ಮ ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆಯನ್ನು ಪರಿಶೀಲಿಸಿ",
  },
  confirm_save: {
    en: "Confirm and save",
    hi: "पुष्टि करें और सहेजें",
    te: "నిర్ధారించి సేవ్ చేయండి",
    ta: "உறுதிசெய்து சேமிக்கவும்",
    kn: "ದೃಢೀಕರಿಸಿ ಮತ್ತು ಉಳಿಸಿ",
  },
  re_record: {
    en: "Re-record",
    hi: "फिर से रिकॉर्ड करें",
    te: "మళ్ళీ రికార్డ్ చేయండి",
    ta: "மீண்டும் பதிவு செய்யவும்",
    kn: "ಮತ್ತೆ ರೆಕಾರ್ಡ್ ಮಾಡಿ",
  },
  saving: {
    en: "Saving reference",
    hi: "समीक्षा सहेजी जा रही है",
    te: "సమీక్ష సేవ్ అవుతోంది",
    ta: "கருத்து சேமிக்கப்படுகிறது",
    kn: "ವಿಮರ್ಶೆ ಉಳಿಸಲಾಗುತ್ತಿದೆ",
  },
  saved_title: {
    en: "Reference added",
    hi: "समीक्षा जोड़ दी गई",
    te: "మీ సమీక్ష జోడించబడింది",
    ta: "கருத்து சேர்க்கப்பட்டது",
    kn: "ವಿಮರ್ಶೆ ಸೇರಿಸಲಾಗಿದೆ",
  },
  saved_desc: {
    en: "Thank you. People scanning {name}'s card can now see your rating and hear your reference.",
    hi: "धन्यवाद। {name} का कार्ड स्कैन करने वाले लोग अब आपकी रेटिंग देख और समीक्षा सुन सकते हैं।",
    te: "ధన్యవాదాలు. {name} కార్డ్ స్కాన్ చేసేవారు ఇప్పుడు మీ రేటింగ్ మరియు సమీక్షను చూడగలరు.",
    ta: "நன்றி. {name} கார்டை ஸ்கேன் செய்பவர்கள் இப்போது உங்கள் மதிப்பீட்டையும் கருத்தையும் காணலாம்.",
    kn: "ಧನ್ಯವಾದಗಳು. {name} ಕಾರ್ಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡುವವರು ಈಗ ನಿಮ್ಮ ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆಯನ್ನು ನೋಡಬಹುದು.",
  },
  back_to_card: {
    en: "Back to {name}'s card",
    hi: "{name} के कार्ड पर वापस जाएं",
    te: "{name} కార్డ్‌కు తిరిగి వెళ్ళండి",
    ta: "{name} கார்டுக்குத் திரும்பு",
    kn: "{name} ಕಾರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ",
  },
  err_enter_name: {
    en: "Please enter your name.",
    hi: "कृपया अपना नाम दर्ज करें।",
    te: "దయచేసి మీ పేరు నమోదు చేయండి.",
    ta: "உங்கள் பெயரை உள்ளிடவும்.",
    kn: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
  },
  err_enter_city: {
    en: "Please enter your city.",
    hi: "कृपया अपना शहर दर्ज करें।",
    te: "దయచేసి మీ నగరం నమోదు చేయండి.",
    ta: "உங்கள் நகரத்தை உள்ளிடவும்.",
    kn: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ನಗರವನ್ನು ನಮೂದಿಸಿ.",
  },
  err_invalid_phone: {
    en: "Enter a valid 10-digit mobile number starting 6 to 9.",
    hi: "6 से 9 से शुरू होने वाला 10 अंकों का मोबाइल नंबर दर्ज करें।",
    te: "6 నుండి 9 తో ప్రారంభమయ్యే 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.",
    ta: "6 முதல் 9 இல் தொடங்கும் 10 இலக்க மொபைல் எண்ணை உள்ளிடவும்.",
    kn: "6 ರಿಂದ 9 ರೊಂದಿಗೆ ಪ್ರಾರಂಭವಾಗುವ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನಮೂದಿಸಿ.",
  },
  err_ref_too_short: {
    en: "That was too short. Please say a little more.",
    hi: "यह बहुत छोटा था। कृपया थोड़ा और बोलें।",
    te: "అది చాలా తక్కువగా ఉంది. దయచేసి ఇంకొంచెం మాట్లాడండి.",
    ta: "மிகக் குறைவாக இருந்தது. இன்னும் கொஞ்சம் பேசவும்.",
    kn: "ಅದು ತುಂಬಾ ಚಿಕ್ಕದಾಗಿತ್ತು. ದಯವಿಟ್ಟು ಇನ್ನಷ್ಟು ಮಾತನಾಡಿ.",
  },
  err_duplicate_ref: {
    en: "You have already added a reference for this worker.",
    hi: "आप इस कार्यकर्ता के लिए पहले ही समीक्षा जोड़ चुके हैं।",
    te: "మీరు ఇప్పటికే ఈ కార్మికుడికి ఒక సమీక్షను జోడించారు.",
    ta: "நீங்கள் ஏற்கனவே இந்தப் பணியாளருக்கு ஒரு கருத்தைச் சேர்த்துள்ளீர்கள்.",
    kn: "ನೀವು ಈಗಾಗಲೇ ಈ ಕೆಲಸಗಾರರಿಗೆ ವಿಮರ್ಶೆಯನ್ನು ಸೇರಿಸಿದ್ದೀರಿ.",
  },
  err_otp_wrong: {
    en: "That code is not right.",
    hi: "वह कोड सही नहीं है।",
    te: "ఆ కోడ్ సరైనది కాదు.",
    ta: "அந்த குறியீடு சரியில்லை.",
    kn: "ಆ ಕೋಡ್ ಸರಿಯಾಗಿಲ್ಲ.",
  },
  err_otp_locked: {
    en: "Too many tries. Start again.",
    hi: "बहुत अधिक प्रयास। फिर से शुरू करें।",
    te: "చాలాసార్లు తప్పుగా ప్రయత్నించారు. మళ్లీ ప్రారంభించండి.",
    ta: "பல முயற்சிகள். மீண்டும் தொடங்கவும்.",
    kn: "ತುಂಬಾ ಪ್ರಯತ್ನಗಳು. ಮತ್ತೆ ಪ್ರಾರಂಭಿಸಿ.",
  },
};

export function tRef(key, languageCode, vars = {}) {
  const prefix = getLangPrefix(languageCode);
  const entry = REF_MESSAGES[key];
  let str = entry ? (entry[prefix] || entry.en) : "";
  for (const [k, v] of Object.entries(vars)) {
    str = str.replace(new RegExp(`\\{${k}\\}`, "g"), v ?? "");
  }
  return str;
}
