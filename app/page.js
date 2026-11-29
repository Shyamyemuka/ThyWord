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
      .then((d) => { if (d.ok) setConfig(d); })
      .catch(() => {});
  }, []);

  return (
    <>
      <Navbar />
      <main className="landing-shell">
        {/* ===== HERO ===== */}
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-badge">Voice-first &middot; Zero commissions &middot; Free</div>
            <h1 className="hero-title">
              Speak in your language.<br />
              Get your <span className="highlight">work card</span> in seconds.
            </h1>
            <p className="hero-subtitle">
              A simple voice tool for home cooks, drivers, tailors, and domestic helpers
              across India. Speak for 30 seconds and get a bilingual digital visiting card
              with a QR code and phone-verified spoken references &mdash; no typing, no commissions.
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
                Try a Demo
              </a>
            </div>

            <div className="hero-status">
              <ProviderBanner config={config} />
              <a href="/status" className="status-link">System status &rarr;</a>
            </div>
          </div>

          {/* Animated phone visual */}
          <div className="hero-visual">
            <div className="phone-mockup">
              <div className="phone-notch" />
              <span className="phone-screen-label">ThyWord</span>
              <div className="phone-mic-ring">
                <svg viewBox="0 0 24 24" width="32" height="32" fill="#ffffff" aria-hidden="true">
                  <path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a1 1 0 1 0-2 0 3 3 0 0 1-6 0 1 1 0 1 0-2 0 5 5 0 0 0 4 4.9V19H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-3.1A5 5 0 0 0 17 11Z" />
                </svg>
              </div>
              <div className="phone-wave-bars" aria-hidden="true">
                <div className="bar" /><div className="bar" /><div className="bar" />
                <div className="bar" /><div className="bar" /><div className="bar" />
                <div className="bar" />
              </div>
              <div className="phone-transcript-bubble">
                &ldquo;Mera naam Kavita hai, 8 saal se khana banati hoon, Indiranagar mein subah 7 se 11...&rdquo;
              </div>
              <div className="phone-card-preview">
                <span className="phone-card-name">Kavita — Cook</span>
                <span className="phone-card-detail">Indiranagar &middot; ₹6,000/mo &middot; 8 yrs</span>
              </div>
            </div>

            <div className="floating-card">
              <span className="floating-card-badge">Phone verified</span>
              <span className="floating-card-name">Reference</span>
              <span className="floating-card-skill">&ldquo;Kavita cooked for us for 3 years. Highly recommend.&rdquo;</span>
              <div className="floating-qr">
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                  <rect x="3" y="14" width="7" height="7" /><rect x="15" y="15" width="4" height="4" />
                </svg>
              </div>
            </div>
          </div>
        </section>

        {/* ===== HOW IT WORKS (visual flow) ===== */}
        <section className="landing-section">
          <div className="landing-section-inner">
            <h2 className="section-heading">How ThyWord Works</h2>
            <p className="section-subheading">
              Four simple steps — from speaking in your language to sharing a professional work card on WhatsApp.
            </p>

            <div className="flow-visual">
              <div className="flow-step">
                <div className="flow-step-icon">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                  </svg>
                </div>
                <span className="flow-step-num">Step 1</span>
                <h3 className="flow-step-title">Speak</h3>
                <p className="flow-step-desc">
                  Tap one mic button and talk naturally about your work in Hindi, Telugu, Tamil, Kannada, or English. 30 seconds is enough.
                </p>
              </div>

              <div className="flow-step">
                <div className="flow-step-icon">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="8" y1="13" x2="16" y2="13" />
                    <line x1="8" y1="17" x2="12" y2="17" />
                  </svg>
                </div>
                <span className="flow-step-num">Step 2</span>
                <h3 className="flow-step-title">Extract</h3>
                <p className="flow-step-desc">
                  ThyWord listens and auto-fills your name, skills, area, timings, and expected pay — no forms to fill.
                </p>
              </div>

              <div className="flow-step">
                <div className="flow-step-icon">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span className="flow-step-num">Step 3</span>
                <h3 className="flow-step-title">Confirm</h3>
                <p className="flow-step-desc">
                  It reads back your details aloud. Say &ldquo;yes&rdquo; or tap to fix any field — entirely by voice.
                </p>
              </div>

              <div className="flow-step">
                <div className="flow-step-icon">
                  <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
                    <polyline points="16 6 12 2 8 6" />
                    <line x1="12" y1="2" x2="12" y2="15" />
                  </svg>
                </div>
                <span className="flow-step-num">Step 4</span>
                <h3 className="flow-step-title">Share</h3>
                <p className="flow-step-desc">
                  Get a bilingual card with a QR code. Download the PNG or share the live link on WhatsApp instantly.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== WHAT'S INSIDE (modules) ===== */}
        <section className="landing-section alt-bg">
          <div className="landing-section-inner">
            <h2 className="section-heading">What Powers ThyWord</h2>
            <p className="section-subheading">
              Built-in modules that work together to turn voice into a professional work card.
            </p>

            <div className="modules-grid">
              <div className="module-card">
                <div className="module-icon bg-blue">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  </svg>
                </div>
                <h3 className="module-title">Voice Capture</h3>
                <p className="module-desc">
                  Records up to 30 seconds of natural speech. Detects silence automatically, shows a live waveform, and works on budget Android phones.
                </p>
              </div>

              <div className="module-card">
                <div className="module-icon bg-orange">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                  </svg>
                </div>
                <h3 className="module-title">Multi-Language STT</h3>
                <p className="module-desc">
                  Understands Hindi, Telugu, Tamil, Kannada, and code-mixed speech (Hinglish, Tanglish). Falls back to browser speech recognition offline.
                </p>
              </div>

              <div className="module-card">
                <div className="module-icon bg-dark">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4M12 8h.01" />
                  </svg>
                </div>
                <h3 className="module-title">Smart Extraction</h3>
                <p className="module-desc">
                  Parses spoken numbers, times, and local currencies from your sentence. Converts &ldquo;chhe hazaar&rdquo; to ₹6,000, &ldquo;subah saat&rdquo; to 07:00.
                </p>
              </div>

              <div className="module-card">
                <div className="module-icon bg-blue">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
                    <rect x="3" y="14" width="7" height="7" /><rect x="15" y="15" width="4" height="4" />
                  </svg>
                </div>
                <h3 className="module-title">Bilingual Card + QR</h3>
                <p className="module-desc">
                  Generates a card in English and your spoken language with a scannable QR code. Download as PNG or share the live link.
                </p>
              </div>

              <div className="module-card">
                <div className="module-icon bg-orange">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                </div>
                <h3 className="module-title">Phone-Verified References</h3>
                <p className="module-desc">
                  Past employers scan the QR, verify by OTP, and record a 15-second spoken reference. Phone stays private, label says &ldquo;Phone verified&rdquo;.
                </p>
              </div>

              <div className="module-card">
                <div className="module-icon bg-dark">
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                </div>
                <h3 className="module-title">Privacy First</h3>
                <p className="module-desc">
                  Employer phones are stored as salted hashes only — never shown or logged. Workers own their card and carry it anywhere.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== WHO IT'S FOR ===== */}
        <section className="landing-section">
          <div className="landing-section-inner">
            <h2 className="section-heading">Built For</h2>
            <p className="section-subheading">
              Two groups who need each other every day but have no simple way to connect.
            </p>

            <div className="audience-grid">
              <div className="audience-card">
                <span className="audience-label">Workers</span>
                <h3 className="audience-title">Independent local service providers</h3>
                <p className="audience-desc">
                  Home cooks, drivers, tailors, domestic helpers — across cities and towns.
                  Carry your own reputation without paying commissions, typing English, or depending on a middleman app.
                </p>
              </div>
              <div className="audience-card">
                <span className="audience-label">Families</span>
                <h3 className="audience-title">People looking for trusted help</h3>
                <p className="audience-desc">
                  Working couples, families, students who shift houses or need a new cook or driver.
                  See skills, timings, and pay at a glance. Hear a real neighbour vouch for the worker before you call.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ===== FAQ ===== */}
        <section className="landing-section alt-bg">
          <div className="landing-section-inner">
            <h2 className="section-heading">Common Questions</h2>
            <div className="faq-list">
              <details className="faq-item">
                <summary>Is ThyWord free to use?</summary>
                <div className="faq-answer">
                  Yes. No sign-up, no subscription, no commissions. The worker creates a card, shares it, and that&apos;s it.
                </div>
              </details>
              <details className="faq-item">
                <summary>Which languages are supported?</summary>
                <div className="faq-answer">
                  Hindi, Telugu, Tamil, Kannada, and English — including code-mixed speech like Hinglish, Tenglish, Tanglish, and Kanglish.
                </div>
              </details>
              <details className="faq-item">
                <summary>Do I need to install an app?</summary>
                <div className="faq-answer">
                  No. ThyWord runs in your phone&apos;s browser — Chrome, Safari, or any modern browser. No app store required.
                </div>
              </details>
              <details className="faq-item">
                <summary>How are references verified?</summary>
                <div className="faq-answer">
                  Past employers scan the worker&apos;s QR code, complete a phone OTP verification, and then record a 15-second spoken reference.
                  Their phone number is hashed and never shown — only the label &ldquo;Phone verified&rdquo; appears.
                </div>
              </details>
              <details className="faq-item">
                <summary>What if speech recognition doesn&apos;t work?</summary>
                <div className="faq-answer">
                  If the browser can&apos;t transcribe your voice, ThyWord offers a simple text box where you (or someone helping you)
                  can type one sentence. It still auto-extracts your details — no long forms.
                </div>
              </details>
              <details className="faq-item">
                <summary>Is my data private?</summary>
                <div className="faq-answer">
                  Workers own their cards. Employer phone numbers are stored as salted SHA-256 hashes only — never displayed, never logged.
                  There are no accounts and no tracking.
                </div>
              </details>
            </div>
          </div>
        </section>

        {/* ===== Footer ===== */}
        <footer className="landing-footer">
          <p><strong>ThyWord</strong> &mdash; Voice-first work cards for India&apos;s local workforce.</p>
          <p style={{ marginTop: "8px" }}>
            <a href="/create">Create a card</a> &middot; <a href="/status">System status</a>
          </p>
        </footer>
      </main>
    </>
  );
}
