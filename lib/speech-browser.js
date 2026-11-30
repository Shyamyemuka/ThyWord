"use client";

import { getLangPrefix } from "./i18n.js";

export function hasSpeechRecognition() {
  if (typeof window === "undefined") return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startBrowserRecognition({ languageCode, onInterim, onResult, onError } = {}) {
  if (typeof window === "undefined") return { stop: () => {} };
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    onError?.("no_speech");
    return { stop: () => {} };
  }

  const recognition = new SR();
  const lang = !languageCode || languageCode === "unknown" ? "en-IN" : languageCode;
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.continuous = true;

  let finalTranscript = "";
  let latestCombined = "";
  let stopped = false;

  recognition.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const piece = event.results[i][0]?.transcript || "";
      if (event.results[i].isFinal) {
        finalTranscript += (finalTranscript ? " " : "") + piece.trim();
      } else {
        interim += piece;
      }
    }
    const combined = [finalTranscript, interim.trim()].filter(Boolean).join(" ");
    if (combined) latestCombined = combined;
    onInterim?.(combined);
  };

  recognition.onerror = (event) => {
    if (!stopped) {
      onError?.(event.error || "speech_error");
    }
  };

  recognition.onend = () => {
    if (!stopped) {
      stopped = true;
      onResult?.((finalTranscript || latestCombined).trim());
    }
  };

  try {
    recognition.start();
  } catch {
    onError?.("speech_start_failed");
  }

  return {
    stop: () => {
      if (stopped) return;
      stopped = true;
      try {
        recognition.stop();
      } catch { /* ignore */ }
      onResult?.((finalTranscript || latestCombined).trim());
    },
  };
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && window.speechSynthesis) {
    try {
      window.speechSynthesis.cancel();
    } catch { /* ignore */ }
  }
}

export function speakBrowser(text, languageCode) {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || !window.speechSynthesis || !text) {
      resolve(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const prefix = getLangPrefix(languageCode);

      setTimeout(() => {
        try {
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = languageCode || "en-IN";

          const voices = window.speechSynthesis.getVoices() || [];
          const match = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
          if (match) {
            utter.voice = match;
          }

          utter.onend = () => resolve(true);
          utter.onerror = () => resolve(false);
          window.speechSynthesis.speak(utter);
        } catch {
          resolve(false);
        }
      }, 30);
    } catch {
      resolve(false);
    }
  });
}

// ---------------------------------------------------------------------------
// Singleton Speech State & Race-Condition Guard
// ---------------------------------------------------------------------------
let currentAudio = null;
let currentRequestId = 0;
let activeAbortController = null;

export function stopAllSpeech() {
  currentRequestId++;
  if (activeAbortController) {
    try {
      activeAbortController.abort();
    } catch { /* ignore */ }
    activeAbortController = null;
  }
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = "";
    } catch { /* ignore */ }
    currentAudio = null;
  }
  stopSpeaking();
}

export async function speakWithFallback(text, languageCode, { useSarvam = true } = {}) {
  if (!text) return false;

  // Immediately cancel any previous speech (TTS network call or browser synthesis)
  stopAllSpeech();

  const thisRequestId = currentRequestId;

  if (useSarvam) {
    try {
      const controller = new AbortController();
      activeAbortController = controller;

      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: String(text).slice(0, 1000),
          languageCode: languageCode || "hi-IN",
        }),
        signal: controller.signal,
      });

      // If a newer speech call happened while fetching, discard this one
      if (thisRequestId !== currentRequestId) {
        return false;
      }

      if (res.ok) {
        const data = await res.json();
        if (thisRequestId !== currentRequestId) return false;

        if (data.ok && data.audioBase64) {
          const audio = new Audio(`data:${data.mime || "audio/wav"};base64,${data.audioBase64}`);
          currentAudio = audio;

          if (thisRequestId !== currentRequestId) {
            try { audio.pause(); } catch {}
            return false;
          }

          audio.onended = () => {
            if (currentAudio === audio) currentAudio = null;
          };

          try {
            await audio.play();
            return true;
          } catch {
            if (thisRequestId !== currentRequestId) return false;
            // If autoplay blocked, fall through to browser speech
          }
        }
      }
    } catch (err) {
      if (err.name === "AbortError" || thisRequestId !== currentRequestId) {
        return false;
      }
    }
  }

  // Only run browser speech if this request is still the active one
  if (thisRequestId !== currentRequestId) {
    return false;
  }

  return speakBrowser(text, languageCode);
}
