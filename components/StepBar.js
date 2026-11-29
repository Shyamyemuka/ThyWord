"use client";

export default function StepBar({ steps = [], currentIndex = 0, pathLabel = "" }) {
  return (
    <div className="step-bar-wrap" aria-label="Progress">
      {pathLabel && (
        <div className="path-crumb">
          <span className="path-pill">{pathLabel}</span>
          <span className="step-counter">
            Step {Math.min(currentIndex + 1, steps.length)} of {steps.length}
          </span>
        </div>
      )}
      <ol className="step-bar">
        {steps.map((label, idx) => {
          const state =
            idx < currentIndex ? "is-done" : idx === currentIndex ? "is-current" : "";
          return (
            <li key={label} className={`step-item ${state}`}>
              <span className="step-dot" aria-hidden="true">
                {idx < currentIndex ? (
                  <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                ) : (
                  idx + 1
                )}
              </span>
              <span className="step-label">{label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
