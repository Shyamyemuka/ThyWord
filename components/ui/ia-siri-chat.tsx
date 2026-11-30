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
  const [waveformData, setWaveformData] = useState<number[]>(Array(28).fill(0));
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const isControlled = typeof controlledRecording === "boolean";
  const isListening = isControlled ? controlledRecording : internalListening;
  const duration = typeof controlledSeconds === "number" ? controlledSeconds : internalDuration;

  // Waveform visualization reacting to real or simulated voice
  useEffect(() => {
    if (isListening) {
      intervalRef.current = setInterval(() => {
        if (!isControlled) {
          setInternalDuration((prev) => prev + 1);
        }

        const baseMultiplier = level > 0 ? Math.max(0.3, level * 1.5) : 0.6;
        const newWaveform = Array(28)
          .fill(0)
          .map((_, i) => {
            const centerDistance = Math.abs(i - 14) / 14;
            const curve = 1 - centerDistance * 0.45;
            const rand = Math.random() * 0.5 + 0.5;
            return Math.min(100, Math.max(12, rand * 80 * baseMultiplier * curve));
          });
        setWaveformData(newWaveform);

        const currentVol = level > 0 ? level * 100 : Math.random() * 70;
        onVolumeChange?.(currentVol);
      }, 90);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      setWaveformData(Array(28).fill(8));
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isListening, level, isControlled, onVolumeChange]);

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
    <div className={cn("siri-voice-chat-wrapper flex flex-col items-center justify-center relative w-full", className)}>
      <div className="relative z-10 flex flex-col items-center">
        {/* Main Mic Button */}
        <div className="relative flex items-center justify-center">
          <motion.button
            type="button"
            onClick={handleToggleListening}
            className={cn(
              "siri-mic-circle relative w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer",
              isListening ? "is-active" : ""
            )}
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
                >
                  <Loader2 className="w-10 h-10 animate-spin text-current" />
                </motion.div>
              ) : isListening ? (
                <motion.div
                  key="listening"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="flex items-center justify-center"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm bg-current" />
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                >
                  <Mic className="w-10 h-10 sm:w-11 sm:h-11 text-current" strokeWidth={2.2} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Pulse ring strictly contained around the circular border without diffuse page glow */}
          <AnimatePresence>
            {isListening && (
              <motion.div
                className="siri-pulse-ring pointer-events-none"
                initial={{ scale: 1, opacity: 0.7 }}
                animate={{ scale: 1.35, opacity: 0 }}
                transition={{
                  duration: 1.6,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Shaky Waveform Visualizer */}
        <div className="siri-waveform flex items-center justify-center space-x-1 h-12 mt-5" aria-hidden="true">
          {waveformData.map((height, index) => (
            <motion.div
              key={index}
              className="siri-wave-bar"
              animate={{
                height: `${Math.max(4, Math.round(height * 0.42))}px`,
                opacity: isListening ? 0.95 : 0.28,
              }}
              transition={{
                duration: 0.09,
                ease: "easeOut",
              }}
            />
          ))}
        </div>

        {/* Status text & timer */}
        <div className="siri-status-text text-center mt-2">
          {isListening ? (
            <p className="text-sm font-semibold tracking-wide" style={{ color: "var(--ink)" }}>
              Listening... {formatTime(duration)} / {formatTime(maxSeconds)}
              <span className="block text-xs font-normal mt-0.5" style={{ color: "var(--muted)" }}>
                Tap to finish recording
              </span>
            </p>
          ) : (
            <p className="text-sm font-medium" style={{ color: "var(--muted)" }}>
              Tap the mic and speak
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default VoiceChat;
