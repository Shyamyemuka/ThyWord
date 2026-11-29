"use client";

import { useState, useEffect, useRef } from "react";

const SEGMENTS = 10;
const SEG_LEN = 14;
const GRAVITY = 1250;
const DAMPING = 0.94;
const ITERATIONS = 20;

export default function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [dropped, setDropped] = useState(true);
  const [pathD, setPathD] = useState(`M 36 0 L 36 ${SEGMENTS * SEG_LEN}`);
  const [knobPos, setKnobPos] = useState({ x: 36, y: SEGMENTS * SEG_LEN });

  const simRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, startY: 0, moved: false, toggled: false });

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

  useEffect(() => {
    if (!mounted) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const anchorX = 36;
    const nodes = Array.from({ length: SEGMENTS + 1 }, (_, i) => ({
      x: anchorX,
      y: i * SEG_LEN,
      px: anchorX,
      py: i * SEG_LEN,
    }));

    simRef.current = { nodes, anchorX };

    if (prefersReduced) return;

    let raf = 0;
    let last = performance.now();

    const step = (now) => {
      const dt = Math.min(0.025, (now - last) / 1000);
      last = now;

      for (let i = 1; i < nodes.length; i++) {
        const n = nodes[i];
        if (i === nodes.length - 1 && dragRef.current.active) continue;
        const vx = (n.x - n.px) * DAMPING;
        const vy = (n.y - n.py) * DAMPING;
        n.px = n.x;
        n.py = n.y;
        n.x += vx;
        n.y += vy + GRAVITY * dt * dt;
      }

      for (let iter = 0; iter < ITERATIONS; iter++) {
        nodes[0].x = anchorX;
        nodes[0].y = 0;
        for (let i = 0; i < nodes.length - 1; i++) {
          const a = nodes[i];
          const b = nodes[i + 1];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.0001;
          const diff = (dist - SEG_LEN) / dist;
          if (i === 0) {
            b.x -= dx * diff;
            b.y -= dy * diff;
          } else if (i + 1 === nodes.length - 1 && dragRef.current.active) {
            a.x += dx * diff;
            a.y += dy * diff;
          } else {
            a.x += dx * diff * 0.5;
            a.y += dy * diff * 0.5;
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        }
      }

      let d = `M ${nodes[0].x.toFixed(1)} ${nodes[0].y.toFixed(1)}`;
      for (let i = 1; i < nodes.length; i++) {
        d += ` L ${nodes[i].x.toFixed(1)} ${nodes[i].y.toFixed(1)}`;
      }
      setPathD(d);
      const tip = nodes[nodes.length - 1];
      setKnobPos({ x: tip.x, y: tip.y });

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [mounted]);

  const onPointerDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const tip = simRef.current?.nodes[SEGMENTS];
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      baseX: tip ? tip.x : 36,
      baseY: tip ? tip.y : SEGMENTS * SEG_LEN,
      moved: false,
      toggled: false,
    };
  };

  const onPointerMove = (e) => {
    if (!dragRef.current.active || !simRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    if (Math.hypot(dx, dy) > 4) dragRef.current.moved = true;

    const tip = simRef.current.nodes[SEGMENTS];
    const clampedY = Math.max(40, Math.min(SEGMENTS * SEG_LEN + 28, dragRef.current.baseY + dy));
    const clampedX = Math.max(8, Math.min(64, dragRef.current.baseX + dx));
    tip.x = clampedX;
    tip.y = clampedY;
    tip.px = clampedX;
    tip.py = clampedY;

    if (!dragRef.current.toggled && dy >= 18) {
      dragRef.current.toggled = true;
      toggleTheme();
    }
  };

  const onPointerUp = () => {
    if (!dragRef.current.active) return;
    const { moved, toggled } = dragRef.current;
    dragRef.current.active = false;
    if (!moved && !toggled) {
      // Simple click: tug downward slightly and toggle
      if (simRef.current) {
        const tip = simRef.current.nodes[SEGMENTS];
        tip.py = tip.y - 12;
        tip.px = tip.x - 3;
      }
      toggleTheme();
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (simRef.current) {
        const tip = simRef.current.nodes[SEGMENTS];
        tip.py = tip.y - 12;
      }
      toggleTheme();
    }
  };

  if (!mounted) return null;

  return (
    <div
      className="pullcord-wrap"
      style={{ top: "var(--pullcord-top, 0px)", right: "var(--pullcord-right, 1.5rem)", zIndex: "var(--pullcord-z, 120)" }}
    >
      <div
        className={dropped ? "pullcord-inner pullcord-inner--drop" : "pullcord-inner"}
        onAnimationEnd={(e) => {
          if (e.animationName === "pullcord-drop") setDropped(false);
        }}
      >
        <svg width="72" height="220" viewBox="0 0 72 220" className="pullcord-svg" aria-hidden="true">
          <path d={pathD} fill="none" className="pullcord-line" />
        </svg>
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
          className="pullcord-knob-btn"
          style={{
            left: `${knobPos.x}px`,
            top: `${knobPos.y}px`,
          }}
        />
      </div>
    </div>
  );
}
