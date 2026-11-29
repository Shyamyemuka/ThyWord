"use client";

export default function ProviderBanner({ config }) {
  if (!config) return null;
  const sarvam = Boolean(config.providers?.sarvam);
  const gemini = Boolean(config.providers?.gemini);

  return (
    <div className="provider-banner" aria-label="Active voice and field services">
      <span className={`provider-chip ${sarvam ? "is-active" : ""}`}>
        {sarvam ? "Speech: Sarvam" : "Speech: browser (Sarvam key not set)"}
      </span>
      <span className={`provider-chip ${gemini ? "is-active" : ""}`}>
        {gemini ? "Fields: Gemini" : "Fields: rules (Gemini key not set)"}
      </span>
    </div>
  );
}
