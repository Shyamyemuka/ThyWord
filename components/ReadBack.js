"use client";

import { useState, useEffect } from "react";
import { buildReadback } from "../lib/i18n.js";
import { formatPay, formatTime24to12 } from "../lib/normalize.js";

const FIELD_BUTTONS = [
  { key: "name", label: "Name" },
  { key: "skills", label: "Skills" },
  { key: "experienceYears", label: "Experience" },
  { key: "area", label: "Area" },
  { key: "availability", label: "Free time" },
  { key: "pay", label: "Pay" },
  { key: "phone", label: "Phone" },
];

export default function ReadBack({
  fields,
  languageCode,
  onConfirm,
  onFixField,
  onSpeak,
}) {
  const [pickingWrong, setPickingWrong] = useState(false);
  const sentence = buildReadback(fields, languageCode);

  useEffect(() => {
    onSpeak?.(sentence);
  }, [sentence, onSpeak]);

  const spacedPhone = fields.phone ? String(fields.phone).split("").join(" ") : "";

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
        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            Yes, create card
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => setPickingWrong(true)}>
            No, fix something
          </button>
        </div>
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
