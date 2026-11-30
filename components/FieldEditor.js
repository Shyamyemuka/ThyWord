"use client";

import { useState, useEffect, useRef } from "react";
import { SKILLS_TAXONOMY, MAX_FIELD_TRIES } from "../lib/config.js";
import { FIELD_QUESTIONS } from "../lib/i18n.js";
import { normalizePhone, validateCard } from "../lib/validate.js";
import { normalizeTime } from "../lib/normalize.js";
import Recorder from "./Recorder.js";

function to12h(hhmm) {
  const [hStr, mStr] = String(hhmm || "07:00").split(":");
  let h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h)) h = 7;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  const snappedMin = [0, 15, 30, 45].reduce((best, cur) =>
    Math.abs(cur - (Number.isFinite(m) ? m : 0)) < Math.abs(best - (Number.isFinite(m) ? m : 0)) ? cur : best
  , 0);
  return { hour: String(h12), minute: String(snappedMin).padStart(2, "0"), period };
}

function to24h(hour, minute, period) {
  let h = Number(hour);
  if (period === "PM" && h < 12) h += 12;
  if (period === "AM" && h === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

function TimePicker12h({ label, value, onChange }) {
  const { hour, minute, period } = to12h(value);
  const update = (nextH, nextM, nextP) => onChange(to24h(nextH, nextM, nextP));
  return (
    <div className="time-12h-group">
      <span className="field-label">{label}</span>
      <div className="time-12h-selects">
        <select aria-label={`${label} hour`} value={hour} onChange={(e) => update(e.target.value, minute, period)}>
          {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((h) => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>
        <select aria-label={`${label} minute`} value={minute} onChange={(e) => update(hour, e.target.value, period)}>
          {["00", "15", "30", "45"].map((m) => (
            <option key={m} value={m}>:{m}</option>
          ))}
        </select>
        <select aria-label={`${label} AM or PM`} value={period} onChange={(e) => update(hour, minute, e.target.value)}>
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  );
}

export function SingleFieldPrompt({
  fieldKey,
  currentValue,
  lowConfidence = false,
  languageCode,
  useSarvamStt,
  onSave,
  onCancel,
  onSpeak,
}) {
  const [tries, setTries] = useState(0);
  const [textVal, setTextVal] = useState(() => {
    if (fieldKey === "skills") return Array.isArray(currentValue) ? currentValue : [];
    if (fieldKey === "availability") return currentValue || { days: [], start: "07:00", end: "11:00" };
    if (fieldKey === "pay") return currentValue || { amount: "", unit: "month" };
    return currentValue != null ? String(currentValue) : "";
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const question = lowConfidence && fieldKey === "pay" && currentValue?.amount
    ? `Did you say ${currentValue.amount.toLocaleString("en-IN")} rupees?`
    : FIELD_QUESTIONS[fieldKey] || `Please enter ${fieldKey}`;

  const spokenRef = useRef("");
  useEffect(() => {
    if (question && spokenRef.current !== question) {
      spokenRef.current = question;
      onSpeak?.(question);
    }
  }, [question, onSpeak]);

  const handleVoiceAnswer = async ({ blob, transcript: browserText }) => {
    setBusy(true);
    setError("");
    try {
      let spoken = browserText || "";
      if (useSarvamStt) {
        const form = new FormData();
        form.append("file", blob, "field.webm");
        form.append("languageCode", languageCode || "unknown");
        const r = await fetch("/api/stt", { method: "POST", body: form });
        if (r.ok) {
          const j = await r.json();
          if (j.ok && j.transcript) spoken = j.transcript;
        }
      }

      if (!spoken) {
        setTries((t) => t + 1);
        setError("Could not hear that. Please type below.");
        setBusy(false);
        return;
      }

      // Extract the single field using /api/extract
      const exRes = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: spoken, languageCode: languageCode || "hi-IN" }),
      });
      const ex = await exRes.json();
      const extracted = ex.fields?.[fieldKey];

      if (extracted !== null && extracted !== undefined) {
        onSave(fieldKey, extracted);
        return;
      }

      // Direct fallback for simple fields
      if (fieldKey === "name") {
        onSave("name", spoken.trim().slice(0, 60));
        return;
      }
      if (fieldKey === "area") {
        onSave("area", spoken.trim().slice(0, 60));
        return;
      }
      if (fieldKey === "phone") {
        const p = normalizePhone(spoken);
        if (p) {
          onSave("phone", p);
          return;
        }
      }
      if (fieldKey === "experienceYears") {
        const m = spoken.match(/\d{1,2}/);
        if (m) {
          onSave("experienceYears", Number(m[0]));
          return;
        }
      }
      if (fieldKey === "pay") {
        const m = spoken.replace(/,/g, "").match(/\d{3,7}/);
        if (m) {
          onSave("pay", { amount: Number(m[0]), unit: "month" });
          return;
        }
      }

      setTries((t) => t + 1);
      setError(`Heard: "${spoken}". Please type or adjust below.`);
    } catch {
      setTries((t) => t + 1);
      setError("Could not process voice. Please type below.");
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (fieldKey === "name" || fieldKey === "area") {
      const v = String(textVal).trim();
      if (!v || v.length > 60) {
        setError("Enter 1 to 60 characters.");
        return;
      }
      onSave(fieldKey, v);
    } else if (fieldKey === "skills") {
      if (!Array.isArray(textVal) || textVal.length < 1 || textVal.length > 5) {
        setError("Select 1 to 5 skills.");
        return;
      }
      onSave("skills", textVal);
    } else if (fieldKey === "experienceYears") {
      const n = Number(textVal);
      if (!Number.isInteger(n) || n < 0 || n > 60) {
        setError("Enter a whole number between 0 and 60.");
        return;
      }
      onSave("experienceYears", n);
    } else if (fieldKey === "availability") {
      const norm = normalizeTime(textVal.start, textVal.end);
      if (!norm) {
        setError("Start time must be before end time.");
        return;
      }
      onSave("availability", { days: [], start: norm.start, end: norm.end });
    } else if (fieldKey === "pay") {
      const amt = Number(textVal.amount);
      if (!Number.isInteger(amt) || amt < 100 || amt > 1000000) {
        setError("Enter an amount between 100 and 1,000,000.");
        return;
      }
      onSave("pay", { amount: amt, unit: textVal.unit || "month" });
    } else if (fieldKey === "phone") {
      const p = normalizePhone(textVal);
      if (!p) {
        setError("Enter a valid 10-digit Indian mobile number (starting 6-9).");
        return;
      }
      onSave("phone", p);
    }
  };

  const toggleSkill = (skill) => {
    setTextVal((prev) => {
      const arr = Array.isArray(prev) ? prev : [];
      if (arr.includes(skill)) return arr.filter((s) => s !== skill);
      if (arr.length >= 5) return arr;
      return [...arr, skill];
    });
  };

  return (
    <div className="card-panel">
      <div className="prompt-row">
        <p className="prompt-text">{question}</p>
        <button type="button" className="btn btn-small" onClick={() => onSpeak?.(question)}>
          Replay
        </button>
      </div>

      {tries < MAX_FIELD_TRIES && (
        <div className="field-voice-box">
          <Recorder
            compact
            maxSeconds={12}
            minVoicedSeconds={1}
            silenceStopSeconds={2}
            languageCode={languageCode}
            useBrowserStt={true}
            label={busy ? "Checking..." : "Answer by voice"}
            onComplete={handleVoiceAnswer}
            onError={() => setTries((t) => t + 1)}
          />
        </div>
      )}

      <form onSubmit={handleSubmit} className="field-form">
        {fieldKey === "skills" ? (
          <div className="skill-chips">
            {SKILLS_TAXONOMY.map((s) => (
              <button
                key={s}
                type="button"
                className={`chip ${Array.isArray(textVal) && textVal.includes(s) ? "is-selected" : ""}`}
                onClick={() => toggleSkill(s)}
              >
                {s}
              </button>
            ))}
          </div>
        ) : fieldKey === "availability" ? (
          <div className="time-row">
            <TimePicker12h
              label="Start"
              value={textVal.start || "07:00"}
              onChange={(v) => setTextVal({ ...textVal, start: v })}
            />
            <TimePicker12h
              label="End"
              value={textVal.end || "11:00"}
              onChange={(v) => setTextVal({ ...textVal, end: v })}
            />
          </div>
        ) : fieldKey === "pay" ? (
          <div className="pay-row">
            <input
              type="number"
              min="100"
              max="1000000"
              placeholder="Amount (e.g. 6000)"
              value={textVal.amount ?? ""}
              onChange={(e) => setTextVal({ ...textVal, amount: e.target.value })}
            />
            <select
              value={textVal.unit || "month"}
              onChange={(e) => setTextVal({ ...textVal, unit: e.target.value })}
            >
              <option value="month">per month</option>
              <option value="day">per day</option>
              <option value="hour">per hour</option>
            </select>
          </div>
        ) : (
          <input
            type={fieldKey === "experienceYears" ? "number" : fieldKey === "phone" ? "tel" : "text"}
            inputMode={fieldKey === "experienceYears" || fieldKey === "phone" ? "numeric" : "text"}
            placeholder={fieldKey === "phone" ? "10-digit mobile number" : "Type your answer"}
            value={textVal}
            onChange={(e) => setTextVal(e.target.value)}
            autoFocus={tries >= MAX_FIELD_TRIES}
          />
        )}

        {error && <p className="error-text">{error}</p>}

        <div className="btn-row">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Save
          </button>
          {onCancel && (
            <button type="button" className="btn btn-secondary" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

export function FullTypedForm({ initialFields, languageCode, onSubmit, onBack }) {
  const [name, setName] = useState(initialFields?.name || "");
  const [skills, setSkills] = useState(initialFields?.skills || ["Cooking"]);
  const [experienceYears, setExperienceYears] = useState(initialFields?.experienceYears ?? "");
  const [area, setArea] = useState(initialFields?.area || "");
  const [start, setStart] = useState(initialFields?.availability?.start || "07:00");
  const [end, setEnd] = useState(initialFields?.availability?.end || "11:00");
  const [payAmount, setPayAmount] = useState(initialFields?.pay?.amount ?? "");
  const [payUnit, setPayUnit] = useState(initialFields?.pay?.unit || "month");
  const [phone, setPhone] = useState(initialFields?.phone || "");
  const [error, setError] = useState("");

  const toggleSkill = (s) => {
    setSkills((prev) => {
      if (prev.includes(s)) return prev.filter((x) => x !== s);
      if (prev.length >= 5) return prev;
      return [...prev, s];
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      skills,
      experienceYears: Number(experienceYears),
      area: area.trim(),
      availability: { days: [], start, end },
      pay: { amount: Number(payAmount), unit: payUnit },
      phone,
      languageCode: languageCode || "hi-IN",
    };
    const { valid, errors, phone: normPhone } = validateCard(payload);
    if (!valid) {
      setError(errors[0]);
      return;
    }
    onSubmit({ ...payload, phone: normPhone });
  };

  return (
    <form onSubmit={handleSubmit} className="card-panel field-form">
      <h2 className="panel-title">Enter your details</h2>
      <label>
        Name
        <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
      </label>

      <div>
        <span className="field-label">Skills (1 to 5)</span>
        <div className="skill-chips">
          {SKILLS_TAXONOMY.map((s) => (
            <button
              key={s}
              type="button"
              className={`chip ${skills.includes(s) ? "is-selected" : ""}`}
              onClick={() => toggleSkill(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <label>
        Years of experience
        <input type="number" min="0" max="60" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} required />
      </label>

      <label>
        Area / Locality
        <input type="text" value={area} onChange={(e) => setArea(e.target.value)} required />
      </label>

      <div className="time-row">
        <TimePicker12h label="Free from" value={start} onChange={setStart} />
        <TimePicker12h label="Free until" value={end} onChange={setEnd} />
      </div>

      <div className="pay-row">
        <label>
          Pay (₹)
          <input type="number" min="100" max="1000000" value={payAmount} onChange={(e) => setPayAmount(e.target.value)} required />
        </label>
        <label>
          Per
          <select value={payUnit} onChange={(e) => setPayUnit(e.target.value)}>
            <option value="month">month</option>
            <option value="day">day</option>
            <option value="hour">hour</option>
          </select>
        </label>
      </div>

      <label>
        Phone (10 digits)
        <input type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value)} required />
      </label>

      {error && <p className="error-text">{error}</p>}

      <div className="btn-row">
        <button type="submit" className="btn btn-primary">Continue</button>
        {onBack && <button type="button" className="btn btn-secondary" onClick={onBack}>Back</button>}
      </div>
    </form>
  );
}
