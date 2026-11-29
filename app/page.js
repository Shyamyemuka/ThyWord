"use client";

import "./globals.css";

export default function Home() {
  return (
    <main style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "100dvh", padding: "24px", textAlign: "center" }}>
      <h1 style={{ color: "var(--teal)", fontSize: "2rem", marginBottom: "16px" }}>ThyWord</h1>
      <p style={{ color: "var(--ink)", maxWidth: "400px" }}>
        Voice-first work cards for India&apos;s workers. Speak about your work and get a bilingual card with a QR code.
      </p>
    </main>
  );
}
