"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  MAX_INTRO_SECONDS,
  MIN_VOICED_SECONDS,
  SILENCE_STOP_SECONDS,
  SILENCE_RMS,
} from "../lib/config.js";
import { hasSpeechRecognition, startBrowserRecognition } from "../lib/speech-browser.js";
import VoiceChat from "./ui/ia-siri-chat.jsx";

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

export default function Recorder({
  maxSeconds = MAX_INTRO_SECONDS,
  minVoicedSeconds = MIN_VOICED_SECONDS,
  silenceStopSeconds = SILENCE_STOP_SECONDS,
  languageCode = "",
  useBrowserStt = false,
  compact = false,
  label = "Tap to speak",
  onStart,
  onInterimTranscript,
  onComplete,
  onError,
}) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [level, setLevel] = useState(0);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const srRef = useRef(null);
  const chunksRef = useRef([]);

  const statsRef = useRef({
    startTime: 0,
    voicedMs: 0,
    peakRms: 0,
    rmsSum: 0,
    rmsCount: 0,
    lastActiveTime: 0,
    lastFrameTime: 0,
    transcript: "",
    stopped: false,
  });

  const cleanup = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    rafRef.current = null;
    timerRef.current = null;
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close(); } catch { /* ignore */ }
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (srRef.current) {
      try { srRef.current.stop(); } catch { /* ignore */ }
      srRef.current = null;
    }
  }, []);

  useEffect(() => cleanup, [cleanup]);

  const stopRecording = useCallback(() => {
    if (statsRef.current.stopped) return;
    statsRef.current.stopped = true;
    setRecording(false);
    setLevel(0);

    if (srRef.current) {
      try { srRef.current.stop(); } catch { /* ignore */ }
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try { mediaRecorderRef.current.stop(); } catch { /* ignore */ }
    }
  }, []);

  const startRecording = async () => {
    if (recording) {
      stopRecording();
      return;
    }

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      onError?.("mic_blocked");
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onError?.("mic_blocked");
      return;
    }

    streamRef.current = stream;
    chunksRef.current = [];
    const now = performance.now();
    statsRef.current = {
      startTime: now,
      voicedMs: 0,
      peakRms: 0,
      rmsSum: 0,
      rmsCount: 0,
      lastActiveTime: now,
      lastFrameTime: now,
      transcript: "",
      stopped: false,
    };

    const mimeType = pickMimeType();
    let recorder;
    try {
      recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
    } catch {
      cleanup();
      onError?.("mic_blocked");
      return;
    }
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
    };

    recorder.onstop = () => {
      const elapsedS = Math.round((performance.now() - statsRef.current.startTime) / 1000);
      const voicedS = statsRef.current.voicedMs / 1000;
      const peakRms = statsRef.current.peakRms;
      const rawMime = recorder.mimeType || mimeType || "audio/webm";
      const cleanMime = rawMime.split(";")[0].trim() || "audio/webm";
      const blob = new Blob(chunksRef.current, { type: cleanMime });
      const transcript = statsRef.current.transcript;

      cleanup();

      // Reject only if genuinely silent or shorter than minimum voiced duration
      if ((voicedS < minVoicedSeconds && !transcript.trim()) || (peakRms < 0.004 && !transcript.trim())) {
        onError?.("too_short", { durationS: elapsedS, voicedS });
        return;
      }

      onComplete?.({ blob, durationS: Math.max(1, elapsedS), transcript });
    };

    // Level meter + silence detection
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      source.connect(analyser);
      const data = new Float32Array(analyser.fftSize);

      const tick = () => {
        if (statsRef.current.stopped) return;
        analyser.getFloatTimeDomainData(data);
        let sumSq = 0;
        for (let i = 0; i < data.length; i++) sumSq += data[i] * data[i];
        const rms = Math.sqrt(sumSq / data.length);
        const frameNow = performance.now();
        const dt = frameNow - statsRef.current.lastFrameTime;
        statsRef.current.lastFrameTime = frameNow;
        statsRef.current.rmsSum += rms;
        statsRef.current.rmsCount += 1;
        if (rms > statsRef.current.peakRms) statsRef.current.peakRms = rms;

        const speechFloor = Math.min(SILENCE_RMS, 0.006);
        if (rms >= speechFloor) {
          statsRef.current.voicedMs += dt;
          statsRef.current.lastActiveTime = frameNow;
        }

        setLevel(Math.min(1, rms * 10));

        const elapsedMs = frameNow - statsRef.current.startTime;
        const silentMs = frameNow - statsRef.current.lastActiveTime;
        // Stop on silence after at least 1.5s of recording and 3s of silence
        if (elapsedMs > 1500 && silentMs >= silenceStopSeconds * 1000) {
          stopRecording();
          return;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // AudioContext unavailable; still record with timer
    }

    // Optional browser SpeechRecognition in parallel
    if (useBrowserStt && hasSpeechRecognition()) {
      srRef.current = startBrowserRecognition({
        languageCode,
        onInterim: (text) => {
          statsRef.current.transcript = text;
          onInterimTranscript?.(text);
        },
        onResult: (text) => {
          if (text) statsRef.current.transcript = text;
        },
        onError: () => {
          // Ignore recognition error silently; keep audio
        },
      });
    }

    setSeconds(0);
    setRecording(true);
    onStart?.();
    recorder.start(250);

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((performance.now() - statsRef.current.startTime) / 1000);
      setSeconds(elapsed);
      if (elapsed >= maxSeconds) {
        stopRecording();
      }
    }, 250);
  };

  if (!compact) {
    return (
      <div className="recorder-siri-container w-full flex flex-col items-center justify-center">
        <VoiceChat
          recording={recording}
          level={level}
          seconds={seconds}
          maxSeconds={maxSeconds}
          onStart={startRecording}
          onStop={stopRecording}
        />
      </div>
    );
  }

  return (
    <div className={`recorder recorder-compact`}>
      <button
        type="button"
        className={`mic-btn ${recording ? "is-recording" : ""} mic-btn-compact`}
        onClick={startRecording}
        aria-label={recording ? "Stop recording" : label}
      >
        <svg viewBox="0 0 24 24" width={28} height={28} fill="currentColor" aria-hidden="true">
          {recording ? (
            <rect x="6" y="6" width="12" height="12" rx="2" />
          ) : (
            <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
          )}
        </svg>
      </button>

      {recording ? (
        <div className="recorder-status">
          <div className="level-meter" aria-hidden="true">
            <div className="level-fill" style={{ width: `${Math.round(level * 100)}%` }} />
          </div>
          <span className="timer-text">{seconds}s / {maxSeconds}s — Tap to stop</span>
        </div>
      ) : (
        <span className="recorder-label">{label}</span>
      )}
    </div>
  );
}
