"use client";

import { CARD_LABELS, getLangPrefix } from "../lib/i18n.js";

export default function ReferenceList({ references = [], languageCode = "en-IN" }) {
  const prefix = getLangPrefix(languageCode);
  const nativeTitle = prefix !== "en" ? CARD_LABELS.references[prefix] : "";
  const count = references.length;

  return (
    <section className="ref-section">
      <div className="ref-header">
        <h2 className="panel-title">
          {count} spoken {count === 1 ? "reference" : "references"} (phone verified)
        </h2>
        {nativeTitle && <p className="label-native">{nativeTitle}</p>}
      </div>

      {count === 0 ? (
        <p className="ref-empty">No references yet. Past employers can add one using the button above.</p>
      ) : (
        <ul className="ref-list">
          {references.map((ref) => (
            <li key={ref.id} className="ref-item card-panel">
              <div className="ref-meta-top">
                <span className="ref-badge">Phone verified</span>
                <span className="ref-locality">{ref.employerLocality}</span>
                {ref.monthsWorked != null && (
                  <span className="ref-months">worked {ref.monthsWorked} months</span>
                )}
              </div>

              <audio controls src={ref.audioUrl} preload="none" className="ref-audio" />

              <p className="ref-transcript">
                {ref.transcript ? ref.transcript : "Transcript not available"}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
