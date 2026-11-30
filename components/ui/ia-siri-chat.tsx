"use client";

import { Mic, Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface VoiceChatProps {
  onStart?: () => void;
  onStop?: (duration: number) => void;
  onVolumeChange?: (volume: number) => void;
  className?: string;
  demoMode?: boolean;
  recording?: boolean;
  level?: number;
  seconds?: number;
  maxSeconds?: number;
}

export function VoiceChat({
  onStart,
  onStop,
  onVolumeChange,
  className,
  demoMode = false,
  recording: controlledRecording,
  level = 0,
  seconds: controlledSeconds,
  maxSeconds = 30,
}: VoiceChatProps) {
  const [internalListening, setInternalListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [internalDuration, setInternalDuration] = useState(0);
  const [waveformData, setWaveformData] = useState<number[]>(Array(24).fill(4));
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const levelRef = useRef(level);

  useEffect(() => {
    levelRef.current = level;
  }, [level]);

  const isControlled = typeof controlledRecording === "boolean";
  const isListening = isControlled ? controlledRecording : internalListening;
  const duration = typeof controlledSeconds === "number" ? controlledSeconds : internalDuration;

  // Waveform visualization reacting to voice activity
  useEffect(() => {
    if (isListening) {
      intervalRef.current = setInterval(() => {
        if (!isControlled) {
          setInternalDuration((prev) => prev + 1);
        }

        const currentLevel = levelRef.current;
        const boost = currentLevel > 0.02 ? Math.min(1, 0.35 + currentLevel * 1.6) : 0.45;
        const newWaveform = Array(24)
          .fill(0)
          .map((_, i) => {
            const centerDistance = Math.abs(i - 11.5) / 11.5;
            const curve = 1 - centerDistance * 0.45;
            const rand = Math.random() * 0.65 + 0.35;
            return Math.min(36, Math.max(5, Math.round(rand * 36 * boost * curve)));
          });
        setWaveformData(newWaveform);

        const currentVol = currentLevel > 0 ? currentLevel * 100 : Math.random() * 60;
        onVolumeChange?.(currentVol);
      }, 90);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setWaveformData(Array(24).fill(4));
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isListening, isControlled, onVolumeChange]);

  // Demo mode sequence if enabled
  useEffect(() => {
    if (!demoMode) return;

    let mounted = true;
    const demoSequence = async () => {
      if (!mounted) return;
      setInternalListening(true);
      onStart?.();

      await new Promise((resolve) => setTimeout(resolve, 3500));
      if (!mounted) return;

      setInternalListening(false);
      setIsProcessing(true);
      onStop?.(internalDuration);

      await new Promise((resolve) => setTimeout(resolve, 1500));
      if (!mounted) return;

      setIsProcessing(false);
      setInternalDuration(0);

      setTimeout(() => {
        if (mounted) demoSequence();
      }, 2500);
    };

    const timeout = setTimeout(demoSequence, 1000);
    return () => {
      mounted = false;
      clearTimeout(timeout);
    };
  }, [demoMode, onStart, onStop, internalDuration]);

  const handleToggleListening = () => {
    if (demoMode) return;

    if (isListening) {
      if (!isControlled) {
        setInternalListening(false);
        onStop?.(duration);
        setInternalDuration(0);
      } else {
        onStop?.(duration);
      }
    } else {
      if (!isControlled) {
        setInternalListening(true);
        onStart?.();
      } else {
        onStart?.();
      }
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  return (
    <div className={cn("siri-voice-chat-wrapper", className)}>
      <div className="siri-voice-stack">
        {/* 1. Circle with the mic in the center */}
        <div className="siri-mic-stage">
          <motion.button
            type="button"
            onClick={handleToggleListening}
            className={cn("siri-mic-circle", isListening ? "is-active" : "")}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            aria-label={isListening ? "Stop recording" : "Tap to speak"}
          >
            <AnimatePresence mode="wait">
              {isProcessing ? (
                <motion.div
                  key="processing"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="siri-mic-icon-wrap"
                >
                  <Loader2 size={38} strokeWidth={2.2} className="siri-spin" />
                </motion.div>
              ) : (
                <motion.div
                  key={isListening ? "listening" : "idle"}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="siri-mic-icon-wrap"
                >
                  <Mic size={38} strokeWidth={2.1} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Strictly circular pulse ring around the 96px button */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                className="siri-pulse-ring"
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 1.38, opacity: 0 }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* 2. Below the circle: Tap to finish recording / Tap the mic and speak */}
        <div className="siri-action-label">
          {isListening ? "Tap to finish recording" : "Tap the mic and speak"}
        </div>

        {/* 3. Below that: The waves */}
        <div className="siri-waveform" aria-hidden="true">
          {waveformData.map((height, index) => (
            <motion.div
              key={index}
              className="siri-wave-bar"
              animate={{
                height: `${height}px`,
                opacity: isListening ? 0.92 : 0.28,
              }}
              transition={{
                duration: 0.09,
                ease: "easeOut",
              }}
            />
          ))}
        </div>

        {/* 4. Below that: Listening status & timer */}
        <div className="siri-listening-status">
          {isListening ? `Listening... ${formatTime(duration)} / ${formatTime(maxSeconds)}` : ""}
        </div>
      </div>
    </div>
  );
}

export default VoiceChat;
