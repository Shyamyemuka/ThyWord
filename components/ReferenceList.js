"use client";

import { CARD_LABELS, getLangPrefix } from "../lib/i18n.js";
import StarRating from "./StarRating.js";

export default function ReferenceList({ references = [], languageCode = "en-IN" }) {
  const prefix = getLangPrefix(languageCode);
  const nativeTitle = prefix !== "en" ? CARD_LABELS.references[prefix] : "";
  const count = references.length;

  const rated = references.filter((r) => typeof r.rating === "number" && r.rating >= 1);
  const averageRating =
    rated.length > 0
      ? Math.round((rated.reduce((sum, r) => sum + r.rating, 0) / rated.length) * 10) / 10
      : null;

  return (
    <section className="ref-section">
      {/* 1. Show Overall Rating Summary FIRST before going through reviews */}
      {count > 0 && averageRating != null && (
        <div className="rating-summary-card card-panel">
          <div className="rating-summary-score">
            <span className="rating-big-number">{averageRating.toFixed(1)}</span>
            <span className="rating-out-of">/ 5</span>
          </div>
          <div className="rating-summary-details">
            <StarRating value={averageRating} size={22} showValue={false} />
            <p className="rating-summary-caption">
              Average rating from <strong>{count}</strong> phone-verified {count === 1 ? "review" : "reviews"}
            </p>
          </div>
        </div>
      )}

      <div className="ref-header">
        <h2 className="panel-title">
          {count} spoken {count === 1 ? "reference" : "references"} (phone verified)
        </h2>
        {nativeTitle && <p className="label-native">{nativeTitle}</p>}
      </div>

      {count === 0 ? (
        <p className="ref-empty">No references yet. Past employers can add a rating and spoken review using the button above.</p>
      ) : (
        <ul className="ref-list">
          {references.map((ref) => (
            <li key={ref.id} className="ref-item card-panel">
              <div className="ref-meta-top">
                <div className="ref-reviewer-info">
                  {ref.reviewerName && (
                    <strong className="ref-reviewer-name">{ref.reviewerName}</strong>
                  )}
                  <span className="ref-locality">{ref.employerLocality}</span>
                  <span className="ref-badge">Phone verified</span>
                  {ref.monthsWorked != null && (
                    <span className="ref-months">worked {ref.monthsWorked} months</span>
                  )}
                </div>
                {typeof ref.rating === "number" && ref.rating >= 1 && (
                  <StarRating value={ref.rating} size={16} />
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
