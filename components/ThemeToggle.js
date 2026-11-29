"use client";

import { useState, useEffect, useRef } from "react";

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [pullY, setPullY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({ active: false, startY: 0, moved: false });

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (saved === "dark" || (!saved && prefersDark)) {
      setIsDark(true);
      document.documentElement.classList.add("dark");
    } else {
      setIsDark(false);
      document.documentElement.classList.remove("dark");
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("theme", "light");
      }
      return next;
    });
  };

  const triggerPull = () => {
    setPullY(26);
    toggleTheme();
    setTimeout(() => setPullY(0), 180);
  };

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, startY: e.clientY, moved: false };
    setDragging(true);
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dy = Math.max(0, Math.min(34, e.clientY - dragRef.current.startY));
    if (dy > 4) dragRef.current.moved = true;
    setPullY(dy);
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    const { moved } = dragRef.current;
    const stretchedEnough = pullY >= 14;
    dragRef.current.active = false;
    setDragging(false);
    setPullY(0);
    if (!moved || stretchedEnough) {
      toggleTheme();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerPull();
    }
  };

  if (!mounted) return null;

  const baseLength = isDark ? 124 : 112;
  const cordLength = baseLength + pullY;

  return (
    <button
      type="button"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onKeyDown={onKeyDown}
      aria-label="Toggle Light / Dark Mode"
      aria-pressed={isDark}
      title={isDark ? "Pull cord for Light Mode" : "Pull cord for Dark Mode"}
      className={`pullcord-wrap ${dragging ? "is-dragging" : ""}`}
    >
      <svg
        width="28"
        height={cordLength + 18}
        viewBox={`0 0 28 ${cordLength + 18}`}
        className="pullcord-svg"
        aria-hidden="true"
      >
        <line
          x1="14"
          y1="0"
          x2="14"
          y2={cordLength}
          className="pullcord-line"
        />
        <circle
          cx="14"
          cy={cordLength + 5}
          r="5.5"
          className="pullcord-knob"
        />
      </svg>
    </button>
  );
}
