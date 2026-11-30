"use client";

import { useState, useEffect, useRef } from "react";
import { buildReadback, YES_WORDS, NO_WORDS, tFlow } from "../lib/i18n.js";
import { formatPay, formatTime24to12 } from "../lib/normalize.js";
import Recorder from "./Recorder.js";

const FIELD_BUTTONS = [
  { key: "name", label: "Name" },
  { key: "skills", label: "Skills" },
  { key: "experienceYears", label: "Experience" },
  { key: "area", label: "Area" },
  { key: "availability", label: "Free time" },
  { key: "pay", label: "Pay" },
  { key: "phone", label: "Phone" },
];

function matchYesNo(text) {
  const clean = String(text || "")
    .toLowerCase()
    .replace(/[.,!?।]/g, "")
    .trim();
  if (!clean) return null;
  if (YES_WORDS.has(clean)) return "yes";
  if (NO_WORDS.has(clean)) return "no";
  const words = clean.split(/\s+/);
  for (const w of words) {
    if (YES_WORDS.has(w)) return "yes";
    if (NO_WORDS.has(w)) return "no";
  }
  return null;
}

export default function ReadBack({
  fields,
  languageCode,
  useSarvamStt = false,
  onConfirm,
  onFixField,
  onSpeak,
}) {
  const [pickingWrong, setPickingWrong] = useState(false);
  const [voiceTries, setVoiceTries] = useState(0);
  const [voiceNote, setVoiceNote] = useState("");
  const sentence = buildReadback(fields, languageCode);

  const spokenRef = useRef("");
  useEffect(() => {
    if (sentence && spokenRef.current !== sentence) {
      spokenRef.current = sentence;
      onSpeak?.(sentence);
    }
  }, [sentence, onSpeak]);

  const spacedPhone = fields.phone ? String(fields.phone).split("").join(" ") : "";

  const handleVoiceAnswer = async ({ blob, transcript: browserText }) => {
    setVoiceNote("");
    let spoken = browserText || "";
    if (useSarvamStt) {
      try {
        const form = new FormData();
        form.append("file", blob, "yesno.webm");
        form.append("languageCode", languageCode || "unknown");
        const r = await fetch("/api/stt", { method: "POST", body: form });
        if (r.ok) {
          const j = await r.json();
          if (j.ok && j.transcript) spoken = j.transcript;
        }
      } catch { /* ignore */ }
    }

    const answer = matchYesNo(spoken);
    if (answer === "yes") {
      onConfirm();
      return;
    }
    if (answer === "no") {
      setPickingWrong(true);
      onSpeak?.(tFlow("which_part_wrong", languageCode));
      return;
    }

    const next = voiceTries + 1;
    setVoiceTries(next);
    if (next === 1) {
      const msg = tFlow("say_yes_or_no", languageCode);
      setVoiceNote(msg);
      onSpeak?.(msg);
    } else {
      setVoiceNote(tFlow("tap_yes_or_no", languageCode));
    }
  };

  return (
    <div className="card-panel">
      <div className="prompt-row">
        <p className="readback-sentence">{sentence}</p>
        <button type="button" className="btn btn-small" onClick={() => onSpeak?.(sentence)}>
          Replay
        </button>
      </div>

      <dl className="summary-list">
        <div><dt>Name</dt><dd>{fields.name}</dd></div>
        <div><dt>Skills</dt><dd>{Array.isArray(fields.skills) ? fields.skills.join(", ") : ""}</dd></div>
        <div><dt>Experience</dt><dd>{fields.experienceYears} years</dd></div>
        <div><dt>Area</dt><dd>{fields.area}</dd></div>
        <div>
          <dt>Free time</dt>
          <dd>{formatTime24to12(fields.availability?.start)} to {formatTime24to12(fields.availability?.end)}</dd>
        </div>
        <div><dt>Pay</dt><dd>{formatPay(fields.pay?.amount, fields.pay?.unit)}</dd></div>
        <div><dt>Phone</dt><dd className="phone-digits">{spacedPhone}</dd></div>
      </dl>

      {!pickingWrong ? (
        <>
          {voiceTries < 2 && (
            <div className="field-voice-box">
              <Recorder
                compact
                maxSeconds={6}
                minVoicedSeconds={0.5}
                silenceStopSeconds={2}
                languageCode={languageCode}
                useBrowserStt={true}
                label="Answer Yes or No by voice"
                onComplete={handleVoiceAnswer}
                onError={() => setVoiceTries((t) => t + 1)}
              />
              {voiceNote && <p className="lang-hint">{voiceNote}</p>}
            </div>
          )}

          <div className="btn-row">
            <button type="button" className="btn btn-primary" onClick={onConfirm}>
              Yes, create card
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setPickingWrong(true)}>
              No, fix something
            </button>
          </div>
        </>
      ) : (
        <div className="fix-picker">
          <p className="prompt-text">Which part is wrong?</p>
          <div className="skill-chips">
            {FIELD_BUTTONS.map((b) => (
              <button
                key={b.key}
                type="button"
                className="chip"
                onClick={() => onFixField(b.key)}
              >
                {b.label}
              </button>
            ))}
          </div>
          <button type="button" className="btn btn-small" onClick={() => setPickingWrong(false)}>
            Back
          </button>
        </div>
      )}
    </div>
  );
}
