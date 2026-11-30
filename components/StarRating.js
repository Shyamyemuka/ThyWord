"use client";

import { useId } from "react";

const STAR_PATH =
  "M12 2.25l2.95 5.98 6.6.96-4.77 4.65 1.13 6.57L12 17.3l-5.91 3.11 1.13-6.57L2.45 9.19l6.6-.96L12 2.25z";

function StarSvg({ fillPercent = 0, size = 20, gradId }) {
  const clamped = Math.max(0, Math.min(100, fillPercent));
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className="star-svg"
      aria-hidden="true"
    >
      {clamped > 0 && clamped < 100 && (
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset={`${clamped}%`} stopColor="#F59E0B" />
            <stop offset={`${clamped}%`} stopColor="transparent" />
          </linearGradient>
        </defs>
      )}
      <path
        d={STAR_PATH}
        fill={
          clamped === 100
            ? "#F59E0B"
            : clamped === 0
            ? "none"
            : `url(#${gradId})`
        }
        stroke={clamped > 0 ? "#F59E0B" : "var(--muted)"}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function StarRating({
  value = 5,
  onChange,
  size = 20,
  showValue = true,
  reviewCount = null,
}) {
  const baseId = useId();
  const safeVal = Math.min(5, Math.max(1, Math.round(Number(value || 5) * 2) / 2));
  const interactive = typeof onChange === "function";

  const stepDown = () => {
    if (!interactive) return;
    onChange(Math.max(1, safeVal - 0.5));
  };

  const stepUp = () => {
    if (!interactive) return;
    onChange(Math.min(5, safeVal + 0.5));
  };

  return (
    <div className={`star-rating ${interactive ? "is-interactive" : ""}`}>
      {interactive && (
        <button
          type="button"
          className="star-step-btn"
          onClick={stepDown}
          disabled={safeVal <= 1}
          aria-label="Decrease rating by 0.5"
        >
          -0.5
        </button>
      )}

      <div className="star-row" role={interactive ? "group" : "img"} aria-label={`Rating ${safeVal} out of 5 stars`}>
        {[1, 2, 3, 4, 5].map((star) => {
          const fillPercent =
            safeVal >= star ? 100 : safeVal >= star - 0.5 ? 50 : 0;

          if (!interactive) {
            return (
              <span key={star} className="star-cell">
                <StarSvg
                  fillPercent={fillPercent}
                  size={size}
                  gradId={`${baseId}-s-${star}`}
                />
              </span>
            );
          }

          const leftVal = star === 1 ? 1 : star - 0.5;
          const rightVal = star;

          return (
            <span key={star} className="star-cell star-interactive-cell">
              <StarSvg
                fillPercent={fillPercent}
                size={size}
                gradId={`${baseId}-s-${star}`}
              />
              <button
                type="button"
                className="star-hit star-hit-left"
                onClick={() => onChange(leftVal)}
                aria-label={`Rate ${leftVal} stars`}
                title={`${leftVal} stars`}
              />
              <button
                type="button"
                className="star-hit star-hit-right"
                onClick={() => onChange(rightVal)}
                aria-label={`Rate ${rightVal} stars`}
                title={`${rightVal} stars`}
              />
            </span>
          );
        })}
      </div>

      {interactive && (
        <button
          type="button"
          className="star-step-btn"
          onClick={stepUp}
          disabled={safeVal >= 5}
          aria-label="Increase rating by 0.5"
        >
          +0.5
        </button>
      )}

      {showValue && (
        <span className="star-value-text">
          <strong>{safeVal.toFixed(1)}</strong>
          <span className="star-max">/5</span>
          {reviewCount != null && (
            <span className="star-count">
              {" "}({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
            </span>
          )}
        </span>
      )}
    </div>
  );
}
