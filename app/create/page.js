"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import "../globals.css";
import { MAX_INTRO_SECONDS, MIN_VOICED_SECONDS, SILENCE_STOP_SECONDS } from "../../lib/config.js";
import { WELCOME, ERROR_MESSAGES, t, tError, tFlow } from "../../lib/i18n.js";
import { hasSpeechRecognition, speakWithFallback } from "../../lib/speech-browser.js";
import Navbar from "../../components/Navbar.js";
import StepBar from "../../components/StepBar.js";
import ProviderBanner from "../../components/ProviderBanner.js";
import LanguageTiles from "../../components/LanguageTiles.js";
import Recorder from "../../components/Recorder.js";
import { SingleFieldPrompt, FullTypedForm } from "../../components/FieldEditor.js";
import ReadBack from "../../components/ReadBack.js";
import WorkCard from "../../components/WorkCard.js";
import { saveOwnedCard } from "../../lib/ownedCards.js";

const SAMPLES = [
  {
    id: "A",
    label: "Sample A (Hindi-English)",
    languageCode: "hi-IN",
    text: "Mera naam Kavita hai, 8 saal se North aur South Indian khana banati hoon, subah 7 se 11 Indiranagar mein free hoon, 5000 nahi 6000 rupaye mahina.",
  },
  {
    id: "B",
    label: "Sample B (Telugu-English)",
    languageCode: "te-IN",
    text: "Na peru Lakshmi, nenu 10 ella nunchi tailoring chesthunna, udayam 9 nundi 1 varaku free, Rajampet lo, nelaku 7000 rupayalu.",
  },
  {
    id: "C",
    label: "Sample C (Missing fields)",
    languageCode: "hi-IN",
    text: "Mera naam Sunita, driver hoon, das saal ka experience, pandrah hazaar rupaye mahina, Hebbal mein, shaam ko free.",
  },
];

const CREATE_STEPS = ["Speak", "Understand", "Confirm", "Your Card"];

function stepIndexForState(state) {
  if (state === "idle" || state === "recording" || state === "needs_transcript") return 0;
  if (state === "transcribing" || state === "extracting" || state === "asking_missing") return 1;
  if (state === "readback" || state === "fixing" || state === "typed_form") return 2;
  return 3;
}

export default function CreatePage() {
  const [config, setConfig] = useState(null);
  const [selectedLang, setSelectedLang] = useState("");
  const [detectedLang, setDetectedLang] = useState("en-IN");
  const [state, setState] = useState("idle");
  const [transcript, setTranscript] = useState("");
  const [typedTranscript, setTypedTranscript] = useState("");
  const [showTypeBox, setShowTypeBox] = useState(false);
  const [fields, setFields] = useState({});
  const [pendingFields, setPendingFields] = useState([]);
  const [fixingKey, setFixingKey] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [micBlocked, setMicBlocked] = useState(false);
  const [speechUnavailable, setSpeechUnavailable] = useState(false);
  const [createdCard, setCreatedCard] = useState(null);
  const sampleRanRef = useRef(false);

  const activeLang = selectedLang || detectedLang || "hi-IN";
  const useSarvamStt = Boolean(config?.providers?.sarvam);
  const welcomeText = t(WELCOME, selectedLang || "en");

  const speak = useCallback(
    (text) => {
      speakWithFallback(text, activeLang, { useSarvam: Boolean(config?.providers?.sarvam) });
    },
    [activeLang, config]
  );

  const runExtraction = useCallback(async (text, lang) => {
    setState("extracting");
    setErrorMsg("");
    try {
      const res = await fetch("/api/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: text, languageCode: lang || "hi-IN" }),
      });
      const data = await res.json();
      if (!data.ok) {
        const msg = tError("could_not_extract", lang || activeLang);
        setErrorMsg(msg);
        speak(msg);
        setState("idle");
        return;
      }
      setFields(data.fields || {});
      const queue = [
        ...(data.missing || []).map((k) => ({ key: k, lowConfidence: false })),
        ...(data.lowConfidence || []).map((k) => ({ key: k, lowConfidence: true })),
      ];
      if (queue.length > 0) {
        setPendingFields(queue);
        setState("asking_missing");
      } else {
        setState("readback");
      }
    } catch {
      const msg = tError("offline", lang || activeLang);
      setErrorMsg(msg);
      speak(msg);
      setState("idle");
    }
  }, [activeLang, speak]);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          setConfig(d);
          if (!d.providers?.sarvam && !hasSpeechRecognition()) {
            setSpeechUnavailable(true);
            setShowTypeBox(true);
            setErrorMsg(ERROR_MESSAGES.no_speech);
          }
        }
      })
      .catch(() => {});

    if (typeof window !== "undefined" && !sampleRanRef.current) {
      const params = new URLSearchParams(window.location.search);
      const sampleId = params.get("sample");
      if (sampleId) {
        const match = SAMPLES.find((s) => s.id.toLowerCase() === sampleId.toLowerCase());
        if (match) {
          sampleRanRef.current = true;
          setSelectedLang(match.languageCode);
          setDetectedLang(match.languageCode);
          setTranscript(match.text);
          runExtraction(match.text, match.languageCode);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleRecordComplete = async ({ blob, durationS, transcript: browserTranscript }) => {
    setState("transcribing");
    setErrorMsg("");
    let finalTranscript = browserTranscript || "";
    let lang = selectedLang || "en-IN";

    if (useSarvamStt) {
      try {
        const cleanType = (blob.type || "audio/webm").split(";")[0].trim() || "audio/webm";
        const cleanBlob = new Blob([blob], { type: cleanType });
        const form = new FormData();
        form.append("file", cleanBlob, "intro.webm");
        form.append("languageCode", selectedLang || "unknown");
        const res = await fetch("/api/stt", { method: "POST", body: form });
        if (res.ok) {
          const data = await res.json();
          if (data.ok && data.transcript) {
            finalTranscript = data.transcript;
            if (data.languageCode && data.languageCode !== "unknown") {
              lang = data.languageCode;
              setDetectedLang(lang);
            }
          }
        } else {
          console.warn("[STT fetch failed]", res.status, await res.text().catch(() => ""));
        }
      } catch (err) {
        console.warn("[STT exception]", err);
        // Fall back to browser transcript if any
      }
    }

    if (!finalTranscript.trim()) {
      // Audio was captured, but no transcript was produced (common offline / without Sarvam key)
      if (durationS >= MIN_VOICED_SECONDS) {
        const msg = tError("could_not_transcribe", activeLang);
        setErrorMsg(msg);
        speak(msg);
        setShowTypeBox(true);
        setState("needs_transcript");
      } else {
        const msg = tError("too_short", activeLang);
        setErrorMsg(msg);
        speak(msg);
        setState("idle");
      }
      return;
    }

    setTranscript(finalTranscript.trim());
    await runExtraction(finalTranscript.trim(), lang);
  };

  const handleRecordError = (code) => {
    if (code === "mic_blocked") {
      setMicBlocked(true);
      const msg = tError("mic_blocked", activeLang);
      setErrorMsg(msg);
      speak(msg);
      setShowTypeBox(true);
      setState("idle");
      return;
    }
    const msg = tError("too_short", activeLang);
    setErrorMsg(msg);
    speak(msg);
    setState("idle");
  };

  const handleTypedTranscriptSubmit = async (e) => {
    e.preventDefault();
    const text = typedTranscript.trim();
    if (!text) return;
    setTranscript(text);
    await runExtraction(text, selectedLang || "en-IN");
  };

  const handleFieldSaved = (key, value) => {
    const updated = { ...fields, [key]: value };
    setFields(updated);

    if (state === "fixing") {
      setFixingKey(null);
      setState("readback");
      return;
    }

    const rest = pendingFields.slice(1);
    setPendingFields(rest);
    if (rest.length === 0) {
      setState("readback");
    }
  };

  const createCard = async (cardFields) => {
    setState("creating");
    setErrorMsg("");
    try {
      const payload = {
        ...cardFields,
        languageCode: activeLang,
        transcript: transcript || typedTranscript || "Voice profile",
      };
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!data.ok) {
        setErrorMsg(data.message || "Could not create card.");
        setState("readback");
        return;
      }
      const ownerToken = data.ownerToken || data.deleteToken;
      if (typeof window !== "undefined" && ownerToken) {
        saveOwnedCard({
          id: data.id,
          name: payload.name,
          ownerToken,
          createdAt: new Date().toISOString(),
        });
      }
      setCreatedCard({ id: data.id, ...payload, cardPath: data.cardPath });
      speak(tFlow("card_ready", activeLang));
      setState("done");
    } catch {
      const msg = tError("offline", activeLang);
      setErrorMsg(msg);
      speak(msg);
      setState("readback");
    }
  };

  const resetFlow = () => {
    setState("idle");
    setTranscript("");
    setTypedTranscript("");
    setFields({});
    setPendingFields([]);
    setFixingKey(null);
    setErrorMsg("");
    setCreatedCard(null);
  };

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <div className="studio-top">
          <StepBar
            steps={CREATE_STEPS}
            currentIndex={stepIndexForState(state)}
            pathLabel={`/create · ${state.replace("_", " ")}`}
          />
          <ProviderBanner config={config} />
        </div>

        {errorMsg && (
          <div className="alert-box" role="alert">
            <p>{errorMsg}</p>
            <button type="button" className="btn btn-small" onClick={() => speak(errorMsg)}>
              Replay
            </button>
          </div>
        )}

        {micBlocked && (
          <div className="card-panel mic-guide">
            <p><strong>How to allow the microphone:</strong></p>
            <p>Tap the lock or tune icon in your browser address bar, set Microphone to Allow, then reload this page.</p>
          </div>
        )}

        {(state === "idle" || state === "recording" || state === "needs_transcript") && (
          <section className="home-stage">
            <LanguageTiles
              selected={selectedLang}
              onSelect={setSelectedLang}
              showAutoHint={!useSarvamStt}
            />

            <div className="prompt-row card-panel">
              <p className="welcome-text">{welcomeText}</p>
              <button type="button" className="btn btn-small" onClick={() => speak(welcomeText)}>
                Replay
              </button>
            </div>

            <Recorder
              maxSeconds={config?.limits?.maxIntroSeconds || MAX_INTRO_SECONDS}
              minVoicedSeconds={config?.limits?.minVoicedSeconds || MIN_VOICED_SECONDS}
              silenceStopSeconds={SILENCE_STOP_SECONDS}
              languageCode={selectedLang || "en-IN"}
              useBrowserStt={true}
              label="Tap the mic and speak"
              onStart={() => {
                setState("recording");
                setErrorMsg("");
                setTranscript("");
              }}
              onInterimTranscript={(txt) => setTranscript(txt)}
              onComplete={handleRecordComplete}
              onError={handleRecordError}
            />

            {transcript && state === "recording" && (
              <p className="live-transcript">&ldquo;{transcript}&rdquo;</p>
            )}

            <div className="type-toggle">
              <button
                type="button"
                className="link-btn"
                onClick={() => setShowTypeBox((v) => !v)}
              >
                {showTypeBox ? "Hide text box" : "Type your sentence instead"}
              </button>
              <button
                type="button"
                className="link-btn"
                onClick={() => setState("typed_form")}
              >
                Fill fields manually
              </button>
            </div>

            {(showTypeBox || speechUnavailable) && (
              <form onSubmit={handleTypedTranscriptSubmit} className="card-panel field-form">
                <label>
                  Speak or type one sentence about your work (auto-sorted by ThyWord)
                  <textarea
                    rows={3}
                    placeholder="e.g. Mera naam Kavita hai, 8 saal se khana banati hoon, Indiranagar mein subah 7 se 11, 6000 rupaye mahina."
                    value={typedTranscript}
                    onChange={(e) => setTypedTranscript(e.target.value)}
                  />
                </label>
                <button type="submit" className="btn btn-primary">
                  Extract details automatically
                </button>
              </form>
            )}

            <div className="sample-bar">
              <p className="lang-hint">Or test with a sample transcript:</p>
              <div className="sample-buttons">
                {SAMPLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="btn btn-small"
                    onClick={async () => {
                      setSelectedLang(s.languageCode);
                      setDetectedLang(s.languageCode);
                      setTranscript(s.text);
                      await runExtraction(s.text, s.languageCode);
                    }}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {state === "transcribing" && (
          <section className="status-stage card-panel">
            <div className="spinner" aria-hidden="true" />
            <p className="status-text">Listening to your words</p>
          </section>
        )}

        {state === "extracting" && (
          <section className="status-stage card-panel">
            <div className="spinner" aria-hidden="true" />
            <p className="status-text">Finding the details</p>
            {transcript && <p className="transcript-preview">&ldquo;{transcript}&rdquo;</p>}
          </section>
        )}

        {state === "asking_missing" && pendingFields[0] && (
          <section className="flow-stage">
            {transcript && <p className="transcript-preview">&ldquo;{transcript}&rdquo;</p>}
            <SingleFieldPrompt
              key={pendingFields[0].key}
              fieldKey={pendingFields[0].key}
              currentValue={fields[pendingFields[0].key]}
              lowConfidence={pendingFields[0].lowConfidence}
              languageCode={activeLang}
              useSarvamStt={useSarvamStt}
              onSave={handleFieldSaved}
              onSpeak={speak}
            />
          </section>
        )}

        {state === "readback" && (
          <section className="flow-stage">
            <ReadBack
              fields={fields}
              languageCode={activeLang}
              useSarvamStt={useSarvamStt}
              onConfirm={() => createCard(fields)}
              onFixField={(key) => {
                setFixingKey(key);
                setState("fixing");
              }}
              onSpeak={speak}
            />
          </section>
        )}

        {state === "fixing" && fixingKey && (
          <section className="flow-stage">
            <SingleFieldPrompt
              key={`fix-${fixingKey}`}
              fieldKey={fixingKey}
              currentValue={fields[fixingKey]}
              languageCode={activeLang}
              useSarvamStt={useSarvamStt}
              onSave={handleFieldSaved}
              onCancel={() => {
                setFixingKey(null);
                setState("readback");
              }}
              onSpeak={speak}
            />
          </section>
        )}

        {state === "typed_form" && (
          <section className="flow-stage">
            <FullTypedForm
              initialFields={fields}
              languageCode={activeLang}
              onSubmit={(validated) => {
                setFields(validated);
                setState("readback");
              }}
              onBack={() => setState("idle")}
            />
          </section>
        )}

        {state === "creating" && (
          <section className="status-stage card-panel">
            <div className="spinner" aria-hidden="true" />
            <p className="status-text">Creating your card</p>
          </section>
        )}

        {state === "done" && createdCard && (
          <section className="flow-stage">
            <div className="prompt-row card-panel">
              <h2 className="panel-title">{tFlow("card_ready", activeLang)}</h2>
              <button type="button" className="btn btn-small" onClick={() => speak(tFlow("card_ready", activeLang))}>
                Replay
              </button>
            </div>
            <WorkCard
              card={createdCard}
              referenceCount={0}
              publicBaseUrl={config?.publicBaseUrl || ""}
              showOpenLink
            />
            <div className="btn-row">
              <button type="button" className="btn btn-secondary" onClick={resetFlow}>
                Create another card
              </button>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
