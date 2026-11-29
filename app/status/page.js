"use client";

import { useState, useEffect } from "react";
import "../globals.css";
import Navbar from "../../components/Navbar.js";

export default function StatusPage() {
  const [config, setConfig] = useState(null);
  const [browser, setBrowser] = useState({});

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => { if (d.ok) setConfig(d); })
      .catch(() => {});

    if (typeof window !== "undefined") {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      setBrowser({
        speechRecognition: Boolean(SR),
        mediaRecorder: typeof MediaRecorder !== "undefined",
        speechSynthesis: Boolean(window.speechSynthesis),
        audioContext: Boolean(window.AudioContext || window.webkitAudioContext),
        userAgent: navigator.userAgent,
      });
    }
  }, []);

  const sarvam = config?.providers?.sarvam;
  const gemini = config?.providers?.gemini;

  return (
    <>
      <Navbar />
      <main className="page-shell">
        <h1 className="panel-title">System Status</h1>
        <p className="status-desc">
          Check whether API keys are set and what browser capabilities are
          available. ThyWord works without keys using browser fallbacks, but
          accuracy improves with Sarvam (speech) and Gemini (extraction).
        </p>

        <section className="card-panel">
          <h2 className="section-sub-heading">Provider Keys</h2>
          <div className="status-grid">
            <div className={`status-row ${sarvam ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">Sarvam (STT / TTS)</span>
              <span className="status-value">{sarvam ? "Set" : "Not set"}</span>
            </div>
            <div className={`status-row ${gemini ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">Gemini (LLM extract)</span>
              <span className="status-value">{gemini ? "Set" : "Not set"}</span>
            </div>
          </div>
          {!sarvam && !gemini && (
            <p className="status-hint">
              No keys configured. The app will use browser speech recognition and
              heuristic extraction. Set <code>SARVAM_API_KEY</code> and{" "}
              <code>GEMINI_API_KEY</code> in your <code>.env</code> file for
              better results.
            </p>
          )}
        </section>

        <section className="card-panel">
          <h2 className="section-sub-heading">Browser Capabilities</h2>
          <div className="status-grid">
            <div className={`status-row ${browser.speechRecognition ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">SpeechRecognition</span>
              <span className="status-value">{browser.speechRecognition ? "Available" : "Not available"}</span>
            </div>
            <div className={`status-row ${browser.mediaRecorder ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">MediaRecorder</span>
              <span className="status-value">{browser.mediaRecorder ? "Available" : "Not available"}</span>
            </div>
            <div className={`status-row ${browser.speechSynthesis ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">Speech Synthesis (TTS)</span>
              <span className="status-value">{browser.speechSynthesis ? "Available" : "Not available"}</span>
            </div>
            <div className={`status-row ${browser.audioContext ? "is-ok" : "is-warn"}`}>
              <span className="status-dot" aria-hidden="true" />
              <span className="status-label">AudioContext</span>
              <span className="status-value">{browser.audioContext ? "Available" : "Not available"}</span>
            </div>
          </div>
        </section>

        <section className="card-panel">
          <h2 className="section-sub-heading">Routes</h2>
          <div className="status-grid">
            <a href="/" className="status-link-row">/ &mdash; Landing page</a>
            <a href="/create" className="status-link-row">/create &mdash; Voice card creation</a>
            <a href="/create?sample=A" className="status-link-row">/create?sample=A &mdash; Sample demo</a>
            <a href="/status" className="status-link-row">/status &mdash; This page</a>
          </div>
        </section>

        {browser.userAgent && (
          <p className="status-hint" style={{ fontSize: "0.8rem", wordBreak: "break-all" }}>
            {browser.userAgent}
          </p>
        )}
      </main>
    </>
  );
}
