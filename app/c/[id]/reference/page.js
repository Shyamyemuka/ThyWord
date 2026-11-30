"use client";

import { useState, useEffect, useCallback, use } from "react";
import "../../../globals.css";
import { MAX_REFERENCE_SECONDS, MIN_REFERENCE_SECONDS, SILENCE_STOP_SECONDS } from "../../../../lib/config.js";
import { ERROR_MESSAGES, LANGUAGES, getLangPrefix, tError, tRef } from "../../../../lib/i18n.js";
import { normalizePhone } from "../../../../lib/validate.js";
import { speakWithFallback } from "../../../../lib/speech-browser.js";
import Recorder from "../../../../components/Recorder.js";
import FaviconLogo from "../../../../components/FaviconLogo.js";
import StarRating from "../../../../components/StarRating.js";

function extractRefHints(text) {
  let monthsWorked = "";
  let employerLocality = "";
  if (!text) return { monthsWorked, employerLocality };

  const mMonths = text.match(/(\d{1,3})\s*(?:mahine|mahino|months?|nelalu|nela|महीने|महीना)/iu);
  const mYears = text.match(/(\d{1,2})\s*(?:saal|sal|years?|yrs?|varshalu|साल)/iu);
  if (mMonths) {
    monthsWorked = mMonths[1];
  } else if (mYears) {
    monthsWorked = String(Number(mYears[1]) * 12);
  }

  const areaA = text.match(/([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?)\s+(?:mein|me|main|lo|la|में)(?![A-Za-z])/u);
  const areaB = text.match(/\b(?:near|in|at)\s+([A-Z][A-Za-z.]+(?:\s[A-Z][A-Za-z.]+)?)/u);
  if (areaA) employerLocality = areaA[1].trim();
  else if (areaB) employerLocality = areaB[1].trim();

  return { monthsWorked, employerLocality };
}

export default function ReferencePage({ params }) {
  const { id } = use(params);

  const [config, setConfig] = useState(null);
  const [workerName, setWorkerName] = useState("");
  const [cardLang, setCardLang] = useState("en-IN");
  const [reviewLangMode, setReviewLangMode] = useState("both"); // "card" | "both" | "en"
  const [customLang, setCustomLang] = useState("en-IN"); // used when cardLang is en-IN
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const [step, setStep] = useState("phone"); // phone | otp | recording | review | saving | saved
  const [reviewerName, setReviewerName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpId, setOtpId] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [code, setCode] = useState("");
  const [rating, setRating] = useState(5);

  const [audioBlob, setAudioBlob] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
  const [durationS, setDurationS] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [employerLocality, setEmployerLocality] = useState("");
  const [monthsWorked, setMonthsWorked] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [cfg, cardRes] = await Promise.all([
          fetch("/api/config").then((r) => r.json()).catch(() => null),
          fetch(`/api/cards/${id}`),
        ]);
        if (!active) return;
        if (cfg?.ok) setConfig(cfg);
        if (!cardRes || cardRes.status === 404) {
          setNotFound(true);
        } else {
          const d = await cardRes.json();
          if (!active) return;
          if (d?.ok && d?.card) {
            setWorkerName(d.card.name);
            const cLang = d.card.languageCode || "en-IN";
            setCardLang(cLang);
            setCustomLang(cLang);
            setReviewLangMode(getLangPrefix(cLang) !== "en" ? "both" : "en");
          } else {
            setNotFound(true);
          }
        }
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    return () => {
      if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    };
  }, [audioPreviewUrl]);

  const cardIsNonEnglish = getLangPrefix(cardLang) !== "en";
  const cardLangLabel = LANGUAGES[cardLang]?.label || "Regional";

  // Active speech & STT language
  const activeSpeechLang = cardIsNonEnglish
    ? (reviewLangMode === "en" ? "en-IN" : cardLang)
    : customLang;

  // Bilingual / localized text helper
  const bi = useCallback(
    (key, vars = {}) => {
      if (cardIsNonEnglish) {
        if (reviewLangMode === "both") {
          const native = tRef(key, cardLang, vars);
          const en = tRef(key, "en-IN", vars);
          if (native === en) return en;
          return `${native} · ${en}`;
        }
        return tRef(key, reviewLangMode === "en" ? "en-IN" : cardLang, vars);
      }
      return tRef(key, customLang, vars);
    },
    [cardIsNonEnglish, reviewLangMode, cardLang, customLang]
  );

  const useSarvamStt = Boolean(config?.providers?.sarvam);
  const promptTextSpeech = tRef("spoken_prompt", activeSpeechLang, { name: workerName || "this worker" });
  const promptTextDisplay = bi("spoken_prompt", { name: workerName || "this worker" });

  const speak = useCallback(
    (txt) => {
      speakWithFallback(txt, activeSpeechLang, { useSarvam: Boolean(config?.providers?.sarvam) });
    },
    [activeSpeechLang, config]
  );

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");
    if (!reviewerName.trim()) {
      const msg = bi("err_enter_name");
      setError(msg);
      speak(tRef("err_enter_name", activeSpeechLang));
      return;
    }
    if (!employerLocality.trim()) {
      const msg = bi("err_enter_city");
      setError(msg);
      speak(tRef("err_enter_city", activeSpeechLang));
      return;
    }
    const norm = normalizePhone(phone);
    if (!norm) {
      const msg = bi("err_invalid_phone");
      setError(msg);
      speak(tRef("err_invalid_phone", activeSpeechLang));
      return;
    }
    try {
      const res = await fetch(`/api/cards/${id}/otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: norm }),
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.message || "Could not send code.");
        return;
      }
      setPhone(norm);
      setOtpId(data.otpId);
      setDemoCode(data.code);
      setCode("");
      setStep("otp");
    } catch {
      const msg = tError("offline", activeSpeechLang);
      setError(msg);
      speak(msg);
    }
  };

  const handleVerifyOtpFormat = (e) => {
    e.preventDefault();
    setError("");
    if (!/^\d{4}$/.test(code.trim())) {
      setError(bi("enter_code"));
      return;
    }
    setStep("recording");
    speak(promptTextSpeech);
  };

  const handleRecordComplete = async ({ blob, durationS: dur, transcript: browserTranscript }) => {
    setError("");
    if (dur < (config?.limits?.minReferenceSeconds || MIN_REFERENCE_SECONDS)) {
      setError(bi("err_ref_too_short"));
      speak(tRef("err_ref_too_short", activeSpeechLang));
      return;
    }

    setAudioBlob(blob);
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl(URL.createObjectURL(blob));
    setDurationS(Math.min(MAX_REFERENCE_SECONDS, Math.max(MIN_REFERENCE_SECONDS, Math.round(dur))));

    let finalTranscript = browserTranscript || "";
    if (useSarvamStt) {
      try {
        const cleanType = (blob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
        const cleanBlob = new Blob([blob], { type: cleanType });
        const form = new FormData();
        form.append("file", cleanBlob, "reference.webm");
        form.append("languageCode", activeSpeechLang || "unknown");
        const r = await fetch("/api/stt", { method: "POST", body: form });
        if (r.ok) {
          const j = await r.json();
          if (j.ok && j.transcript) finalTranscript = j.transcript;
        }
      } catch {
        // Best-effort transcript; keep audio
      }
    }

    setTranscript(finalTranscript);
    const hints = extractRefHints(finalTranscript);
    if (hints.employerLocality && !employerLocality) setEmployerLocality(hints.employerLocality);
    if (hints.monthsWorked && !monthsWorked) setMonthsWorked(hints.monthsWorked);
    setStep("review");
  };

  const handleRecordError = (errCode) => {
    if (errCode === "mic_blocked") {
      const msg = tError("mic_blocked", activeSpeechLang);
      setError(msg);
      speak(msg);
    } else {
      setError(bi("err_ref_too_short"));
      speak(tRef("err_ref_too_short", activeSpeechLang));
    }
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError("");
    if (!reviewerName.trim()) {
      setError(bi("err_enter_name"));
      return;
    }
    if (!employerLocality.trim()) {
      setError(bi("err_enter_city"));
      return;
    }
    if (!audioBlob) {
      setStep("recording");
      return;
    }

    setStep("saving");
    try {
      const cleanType = (audioBlob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
      const cleanAudio = new Blob([audioBlob], { type: cleanType });
      const form = new FormData();
      form.append("audio", cleanAudio, "reference.webm");
      form.append("otpId", otpId);
      form.append("code", code.trim());
      form.append("phone", phone);
      form.append("reviewerName", reviewerName.trim());
      form.append("rating", String(rating));
      form.append("transcript", transcript);
      form.append("languageCode", activeSpeechLang);
      form.append("durationS", String(durationS));
      if (monthsWorked !== "") form.append("monthsWorked", String(monthsWorked));
      form.append("employerLocality", employerLocality.trim());

      const res = await fetch(`/api/cards/${id}/references`, {
        method: "POST",
        body: form,
      });
      const data = await res.json();

      if (res.status === 201 && data.ok) {
        setStep("saved");
        return;
      }
      if (res.status === 409 && data.error === "duplicate") {
        setError(bi("err_duplicate_ref"));
        setStep("review");
        return;
      }
      if (res.status === 429 && data.error === "otp_locked") {
        setError(bi("err_otp_locked"));
        setOtpId("");
        setDemoCode("");
        setCode("");
        setStep("phone");
        return;
      }
      if (data.error === "otp_invalid") {
        setError(bi("err_otp_wrong"));
        setStep("otp");
        return;
      }
      setError(data.message || "Could not save reference.");
      setStep("review");
    } catch {
      const msg = tError("offline", activeSpeechLang);
      setError(msg);
      speak(msg);
      setStep("review");
    }
  };

  if (loading) {
    return (
      <main className="page-shell">
        <header className="app-header">
          <h1 className="brand-title">
            <a href="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <FaviconLogo className="brand-favicon-logo" />
              <span>ThyWord</span>
            </a>
          </h1>
        </header>
        <p>Loading...</p>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="page-shell">
        <header className="app-header">
          <h1 className="brand-title">
            <a href="/" style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
              <FaviconLogo className="brand-favicon-logo" />
              <span>ThyWord</span>
            </a>
          </h1>
        </header>
        <section className="card-panel">
          <h2 className="panel-title">{ERROR_MESSAGES.not_found}</h2>
          <a href="/" className="btn btn-primary">Go to home page</a>
        </section>
      </main>
    );
  }

  return (
    <main className="page-shell">
      <header className="app-header">
        <h1 className="brand-title">
          <a href={`/c/${id}`} style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <FaviconLogo className="brand-favicon-logo" />
            <span>ThyWord</span>
          </a>
        </h1>
        <p className="ref-for-name">{bi("header_for", { name: workerName })}</p>
      </header>

      {/* Language Toggle for Reviewer */}
      <div className="lang-tiles" role="group" aria-label="Choose review language" style={{ marginBottom: "18px" }}>
        {cardIsNonEnglish ? (
          <>
            <button
              type="button"
              className={`lang-tile ${reviewLangMode === "card" ? "is-selected" : ""}`}
              onClick={() => setReviewLangMode("card")}
            >
              {cardLangLabel}
            </button>
            <button
              type="button"
              className={`lang-tile ${reviewLangMode === "both" ? "is-selected" : ""}`}
              onClick={() => setReviewLangMode("both")}
            >
              {cardLangLabel} + English
            </button>
            <button
              type="button"
              className={`lang-tile ${reviewLangMode === "en" ? "is-selected" : ""}`}
              onClick={() => setReviewLangMode("en")}
            >
              English
            </button>
          </>
        ) : (
          Object.values(LANGUAGES).map((l) => (
            <button
              key={l.code}
              type="button"
              className={`lang-tile ${customLang === l.code ? "is-selected" : ""}`}
              onClick={() => setCustomLang(l.code)}
            >
              {l.label}
            </button>
          ))
        )}
      </div>

      {error && (
        <div className="alert-box" role="alert">
          <p>{error}</p>
          <button type="button" className="btn btn-small" onClick={() => speak(error)}>
            Replay
          </button>
        </div>
      )}

      {step === "phone" && (
        <form onSubmit={handleSendOtp} className="card-panel field-form">
          <label>
            {bi("your_name")} *
            <input
              type="text"
              placeholder="e.g. Ramesh Kumar"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              maxLength={60}
              required
            />
          </label>
          <label>
            {bi("your_city")} *
            <input
              type="text"
              placeholder="e.g. Hyderabad"
              value={employerLocality}
              onChange={(e) => setEmployerLocality(e.target.value)}
              maxLength={60}
              required
            />
          </label>
          <label>
            {bi("your_phone")} *
            <input
              type="tel"
              inputMode="numeric"
              placeholder="e.g. 9123456780"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </label>
          <p className="privacy-note">{bi("privacy_note")}</p>
          <button type="submit" className="btn btn-primary">{bi("send_code")}</button>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleVerifyOtpFormat} className="card-panel field-form">
          <div className="otp-demo-box">
            Your code is <strong>{demoCode}</strong> (demo: a real SMS in production)
          </div>
          <label>
            {bi("enter_code")}
            <input
              type="text"
              inputMode="numeric"
              maxLength={4}
              placeholder="4821"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
            />
          </label>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary">{bi("continue_btn")}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setStep("phone")}>
              {bi("change_number")}
            </button>
          </div>
        </form>
      )}

      {step === "recording" && (
        <section className="card-panel">
          <div className="rating-picker-block">
            <p className="prompt-text" style={{ marginBottom: "8px" }}>
              {bi("rate_worker", { name: workerName })}
            </p>
            <StarRating value={rating} onChange={setRating} size={28} />
          </div>

          <div className="prompt-row" style={{ marginTop: "16px" }}>
            <p className="prompt-text">{promptTextDisplay}</p>
            <button type="button" className="btn btn-small" onClick={() => speak(promptTextSpeech)}>
              Replay
            </button>
          </div>
          <p className="privacy-note">{bi("speak_hint")}</p>
          <Recorder
            maxSeconds={config?.limits?.maxReferenceSeconds || MAX_REFERENCE_SECONDS}
            minVoicedSeconds={config?.limits?.minReferenceSeconds || MIN_REFERENCE_SECONDS}
            silenceStopSeconds={SILENCE_STOP_SECONDS}
            languageCode={activeSpeechLang}
            useBrowserStt={true}
            label={bi("tap_to_record")}
            onComplete={handleRecordComplete}
            onError={handleRecordError}
          />
        </section>
      )}

      {step === "review" && (
        <form onSubmit={handleConfirm} className="card-panel field-form">
          <h2 className="panel-title">{bi("review_title")}</h2>
          {audioPreviewUrl && <audio controls src={audioPreviewUrl} className="ref-audio" />}

          <div className="rating-picker-block">
            <span className="field-label">{bi("rate_worker", { name: workerName })} *</span>
            <StarRating value={rating} onChange={setRating} size={26} />
          </div>

          <label>
            {bi("your_name")} *
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="e.g. Ramesh Kumar"
              maxLength={60}
              required
            />
          </label>

          <label>
            {bi("your_city")} *
            <input
              type="text"
              value={employerLocality}
              onChange={(e) => setEmployerLocality(e.target.value)}
              placeholder="e.g. Hyderabad"
              maxLength={60}
              required
            />
          </label>

          <label>
            Transcript (optional, editable)
            <textarea
              rows={3}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="What you said..."
            />
          </label>

          <label>
            Months worked (optional)
            <input
              type="number"
              min="1"
              max="600"
              value={monthsWorked}
              onChange={(e) => setMonthsWorked(e.target.value)}
              placeholder="e.g. 14"
            />
          </label>

          <div className="btn-row">
            <button type="submit" className="btn btn-primary">{bi("confirm_save")}</button>
            <button type="button" className="btn btn-secondary" onClick={() => setStep("recording")}>
              {bi("re_record")}
            </button>
          </div>
        </form>
      )}

      {step === "saving" && (
        <section className="status-stage card-panel">
          <div className="spinner" aria-hidden="true" />
          <p className="status-text">{bi("saving")}</p>
        </section>
      )}

      {step === "saved" && (
        <section className="card-panel">
          <h2 className="panel-title">{bi("saved_title")}</h2>
          <p>{bi("saved_desc", { name: workerName })}</p>
          <a href={`/c/${id}`} className="btn btn-primary" style={{ marginTop: "12px", display: "inline-block" }}>
            {bi("back_to_card", { name: workerName })}
          </a>
        </section>
      )}
    </main>
  );
}
