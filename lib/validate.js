// lib/validate.js — input validation for cards, references, phones
import { SKILLS_TAXONOMY } from "./config.js";

export function normalizePhone(raw) {
  if (!raw) return null;
  // Normalize Indian phone numbers: strip non-digits; use the last 10 digits when length >= 10
  const digits = String(raw).replace(/\D/g, "");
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
