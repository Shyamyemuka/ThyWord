"use client";

import { useState, useEffect } from "react";
import "./globals.css";
import Navbar from "../components/Navbar.js";
import ProviderBanner from "../components/ProviderBanner.js";

export default function LandingPage() {
  const [config, setConfig] = useState(null);

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) setConfig(d);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <main className="landing-shell">
        <section className="hero-section">
          <div className="hero-badge">Voice-first &middot; Zero commissions &middot; Free to use</div>
          <h1 className="hero-title">
            Speak in your language. Get your work card in seconds.
          </h1>
          <p className="hero-subtitle">
            A simple voice tool for home cooks, drivers, tailors, and domestic helpers.
            Speak for 30 seconds and get a bilingual digital visiting card with a QR code
            and phone-verified spoken references.
          </p>

          <div className="hero-actions">
            <a href="/create" className="btn btn-primary btn-lg">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
              <span>Create Your Work Card</span>
            </a>
            <a href="/create?sample=A" className="btn btn-secondary btn-lg">
              Try Sample Demo
            </a>
          </div>

          <div className="hero-status">
            <ProviderBanner config={config} />
            <a href="/status" className="status-link">Check system status &rarr;</a>
          </div>
        </section>

        <section id="how-it-works" className="section-block">
          <h2 className="section-heading">How ThyWord works</h2>
          <div className="steps-grid">
            <div className="feature-card">
              <div className="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
              </div>
              <span className="feature-step">Step 1 &middot; /create</span>
              <h3 className="feature-title">Speak for 30 seconds</h3>
              <p className="feature-desc">
                Tap one mic button and speak naturally in Hindi, Telugu, Tamil, Kannada, or English. No forms to fill.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
              <span className="feature-step">Step 2 &middot; Voice check</span>
              <h3 className="feature-title">Hear &amp; confirm</h3>
              <p className="feature-desc">
                ThyWord extracts your skills, area, timings, and pay, then reads them back so you can confirm by voice.
              </p>
            </div>

            <div className="feature-card">
              <div className="feature-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7" />
                  <rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" />
                  <path d="M14 14h3v3h-3z" />
                  <path d="M20 14v7h-7" />
                </svg>
              </div>
              <span className="feature-step">Step 3 &middot; /c/[id]</span>
              <h3 className="feature-title">Share card &amp; references</h3>
              <p className="feature-desc">
                Download your bilingual PNG card with a QR code. Past employers add 15-second phone-verified spoken references.
              </p>
            </div>
          </div>
        </section>

        <section className="section-block">
          <div className="audience-grid">
            <div className="feature-card">
              <h3 className="feature-title">For workers</h3>
              <p className="feature-desc">
                Carry your own reputation across neighbourhoods without paying commissions or typing an English profile.
              </p>
            </div>
            <div className="feature-card">
              <h3 className="feature-title">For families</h3>
              <p className="feature-desc">
                See skills, timings, and pay at a glance, and hear a real neighbour speak about the worker before calling.
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
