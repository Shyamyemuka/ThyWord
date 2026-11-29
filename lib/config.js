// lib/config.js — constants from docs/APP_FLOW.md section 2
export const MAX_INTRO_SECONDS = 30;
export const MIN_VOICED_SECONDS = 3;
export const SILENCE_STOP_SECONDS = 3;
export const SILENCE_RMS = 0.015;
export const MAX_REFERENCE_SECONDS = 20;
export const MIN_REFERENCE_SECONDS = 5;
export const LOW_CONFIDENCE = 0.6;
export const MAX_RECORD_TRIES = 3;
export const MAX_FIELD_TRIES = 2;
export const OTP_LENGTH = 4;
export const OTP_TTL_SECONDS = 600;
export const OTP_MAX_WRONG = 3;
export const DATA_DIR = process.env.DATA_DIR || "./data";
export const SKILLS_TAXONOMY = [
  "Cooking", "Driving", "Tailoring", "Cleaning",
  "Childcare", "Elder care", "Laundry", "Gardening",
  "Teaching", "Tutoring",
  "Software Engineer", "Hardware Engineer", "Engineer",
  "AI / Data", "MBA / Management", "MCA / IT",
  "Content / Design", "Other",
];
