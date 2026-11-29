"use client";

import { useEffect, useRef, useState } from "react";
import { Renderer, Program, Mesh, Color, Triangle } from "ogl";

const VERT = `
attribute vec2 uv;
attribute vec2 position;

varying vec2 vUv;

void main() {
    vUv = uv;
    gl_Position = vec4(position, 0, 1);
}
`;

const frag = (distortion) => `
precision highp float;

uniform float uTime;
uniform float uSwirl;
uniform float uSpeed;
uniform float uScale;
uniform float uOffsetX;
uniform float uOffsetY;
uniform float uRotation;
uniform float uWaveAmp;
uniform float uWaveFreq;
uniform float uWaveSpeed;
uniform float uGrain;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform vec3 uResolution;

varying vec2 vUv;

float wave(vec2 uv, float freq, float speed, float time) {
    return sin(uv.x * freq + time * speed) * cos(uv.y * freq + time * speed);
}

float random(vec2 st) {
    return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
}

void main() {
    float mr = min(uResolution.x, uResolution.y);
    vec2 uv = (vUv.xy * 2.0 - 1.0) * uResolution.xy / max(mr, 1.0);

    uv = uv * uScale + vec2(uOffsetX, uOffsetY);

    float cosR = cos(uRotation);
    float sinR = sin(uRotation);
    uv = vec2(
        uv.x * cosR - uv.y * sinR,
        uv.x * sinR + uv.y * cosR
    );

    uv.x += wave(uv, uWaveFreq, uWaveSpeed, uTime) * uWaveAmp;
    uv.y += wave(uv + 10.0, uWaveFreq * 1.5, uWaveSpeed * 0.8, uTime) * uWaveAmp * 0.5;

    float angle = atan(uv.y, uv.x);
    float radius = length(uv);
    angle += uSwirl * radius;
    uv = vec2(cos(angle), sin(angle)) * radius;

    float d = -uTime * 0.5 * uSpeed;
    float a = 0.0;
    for (float i = 0.0; i < ${Number(distortion).toFixed(1)}; ++i) {
        a += cos(i - d - a * uv.x);
        d += sin(uv.y * i + a);
    }
    d += uTime * 0.5 * uSpeed;

    float mix1 = (sin(d) + 1.0) * 0.5;
    float mix2 = (cos(a) + 1.0) * 0.5;
    vec3 col = mix(uColorA, uColorB, mix1);
    col = mix(col, uColorC, mix2);

    float grain = (random(gl_FragCoord.xy + uTime) - 0.5) * uGrain;
    col = clamp(col + grain, 0.0, 1.0);

    gl_FragColor = vec4(col, 1.0);
}
`;

function hexToRgb(hex) {
  const cleanHex = String(hex || "#ffffff").replace("#", "");
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;
  return [r, g, b];
}

const LIGHT_COLORS = ["#ffffff", "#e2e8f0", "#cbd5e1"];
const DARK_COLORS = ["#000000", "#16161b", "#2a2a33"];

export function GradientMesh({
  colors = LIGHT_COLORS,
  distortion = 5,
  swirl = 0.45,
  speed = 0.55,
  scale = 1,
  offsetX = 0.0,
  offsetY = 0.0,
  rotation = 90,
  waveAmp = 0.08,
  waveFreq = 8.0,
  waveSpeed = 0.16,
  grain = 0.03,
  ...rest
}) {
  const ctnDom = useRef(null);
  const programRef = useRef(null);

  useEffect(() => {
    const ctn = ctnDom.current;
    if (!ctn) return;

    let renderer;
    try {
      renderer = new Renderer({ alpha: false, dpr: Math.min(window.devicePixelRatio || 1, 1.5) });
    } catch {
      return;
    }

    const gl = renderer.gl;
    gl.clearColor(0, 0, 0, 1);

    const geometry = new Triangle(gl);
    const rgbColors = colors.slice(0, 3).map(hexToRgb);

    const uniforms = {
      uTime: { value: 0 },
      uSwirl: { value: swirl },
      uSpeed: { value: speed },
      uScale: { value: scale },
      uOffsetX: { value: offsetX },
      uOffsetY: { value: offsetY },
      uRotation: { value: rotation },
      uWaveAmp: { value: waveAmp },
      uWaveFreq: { value: waveFreq },
      uWaveSpeed: { value: waveSpeed },
      uGrain: { value: grain },
      uResolution: { value: new Color(1, 1, 1) },
      uColorA: { value: new Color(...(rgbColors[0] || [1, 1, 1])) },
      uColorB: { value: new Color(...(rgbColors[1] || [0.9, 0.9, 0.9])) },
      uColorC: { value: new Color(...(rgbColors[2] || [0.8, 0.8, 0.8])) },
    };

    const program = new Program(gl, {
      vertex: VERT,
      fragment: frag(distortion),
      uniforms,
    });
    programRef.current = program;

    const mesh = new Mesh(gl, { geometry, program });

    function resize() {
      const w = ctn.offsetWidth || window.innerWidth;
      const h = ctn.offsetHeight || window.innerHeight;
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(gl.canvas.width, gl.canvas.height, gl.canvas.width / Math.max(gl.canvas.height, 1));
    }

    window.addEventListener("resize", resize, false);
    resize();

    ctn.appendChild(gl.canvas);

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let animateId = 0;

    function update(t) {
      program.uniforms.uTime.value = t * 0.001;
      renderer.render({ scene: mesh });
      if (!prefersReduced) {
        animateId = requestAnimationFrame(update);
      }
    }

    if (prefersReduced) {
      update(1000);
    } else {
      animateId = requestAnimationFrame(update);
    }

    return () => {
      cancelAnimationFrame(animateId);
      window.removeEventListener("resize", resize);
      programRef.current = null;
      if (gl.canvas.parentNode === ctn) {
        ctn.removeChild(gl.canvas);
      }
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [distortion]);

  useEffect(() => {
    const program = programRef.current;
    if (!program) return;
    const rgb = colors.slice(0, 3).map(hexToRgb);
    if (rgb[0]) program.uniforms.uColorA.value.set(...rgb[0]);
    if (rgb[1]) program.uniforms.uColorB.value.set(...rgb[1]);
    if (rgb[2]) program.uniforms.uColorC.value.set(...rgb[2]);
  }, [colors]);

  return (
    <div
      ref={ctnDom}
      style={{ width: "100%", height: "100%", position: "absolute", inset: 0, overflow: "hidden" }}
      {...rest}
    />
  );
}

export default function GradientMeshBackground() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(document.documentElement.classList.contains("dark"));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  return (
    <div className="gradient-mesh-backdrop" aria-hidden="true">
      <GradientMesh colors={isDark ? DARK_COLORS : LIGHT_COLORS} />
    </div>
  );
}
