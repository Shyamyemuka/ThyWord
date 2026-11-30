"use client";

import { useState, useEffect } from "react";
import "../globals.css";
import Navbar from "../../components/Navbar.js";
import { getOwnedCards, removeOwnedCard } from "../../lib/ownedCards.js";
import { formatPay, formatTime24to12 } from "../../lib/normalize.js";

export default function CreatedCardsPage() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCards() {
      setLoading(true);
      const owned = getOwnedCards();
      if (owned.length === 0) {
        setCards([]);
        setLoading(false);
        return;
      }

      // Fetch full card details for each owned card
      const fetchedCards = await Promise.all(
        owned.map(async (item) => {
          try {
            const res = await fetch(`/api/cards/${item.id}`);
            if (res.status === 404) {
              removeOwnedCard(item.id);
              return null;
            }
            if (res.ok) {
              const data = await res.json();
              if (data.ok && data.card) {
                return {
                  ...data.card,
                  referenceCount: data.references?.length || 0,
                  ownerToken: item.ownerToken,
                };
              }
            }
          } catch (err) {
            console.error("[fetch card error]", err);
          }
          // Fallback to local stored info if network error
          return {
            id: item.id,
            name: item.name || "Work Card",
            skills: [],
            area: "Unknown",
            referenceCount: 0,
            ownerToken: item.ownerToken,
          };
        })
      );

      setCards(fetchedCards.filter(Boolean));
      setLoading(false);
    }

    loadCards();
  }, []);

  return (
    <>
      <Navbar />
      <main className="page-shell created-cards-shell">
        <div className="created-cards-header-row">
          <div>
            <h1 className="panel-title">Your Created Work Cards</h1>
            <p className="created-cards-subtitle">
              Cards created and managed on this device. Click on any card to view its full details, QR code, and voice references.
            </p>
          </div>
          <a href="/create" className="btn btn-primary">
            + Create Another Card
          </a>
        </div>

        {loading ? (
          <div className="card-panel created-cards-loading">
            <div className="spinner" aria-hidden="true" />
            <p className="status-text">Loading your cards...</p>
          </div>
        ) : cards.length === 0 ? (
          <div className="card-panel created-cards-empty">
            <div className="empty-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
            <h2 className="empty-title">No cards found on this device</h2>
            <p className="empty-desc">
              You haven&apos;t created any work cards on this browser yet. Tap below to speak for 30 seconds and get your first digital visiting card.
            </p>
            <a href="/create" className="btn btn-primary btn-lg">
              Create Your Work Card
            </a>
          </div>
        ) : (
          <div className="created-cards-grid">
            {cards.map((c) => {
              const payStr = c.pay?.amount ? formatPay(c.pay.amount, c.pay.unit) : null;
              const freeTimeStr =
                c.availability?.start && c.availability?.end
                  ? `${formatTime24to12(c.availability.start)} to ${formatTime24to12(c.availability.end)}`
                  : null;

              return (
                <div key={c.id} className="card-panel created-card-item">
                  <div className="created-card-top">
                    <div>
                      <h2 className="created-card-name">{c.name || "Work Card"}</h2>
                      <span className="created-card-id">ID: {c.id.slice(0, 10)}...</span>
                    </div>
                    {c.referenceCount > 0 ? (
                      <span className="created-card-ref-badge">
                        ✓ {c.referenceCount} {c.referenceCount === 1 ? "Reference" : "References"}
                      </span>
                    ) : (
                      <span className="created-card-ref-badge-zero">No references yet</span>
                    )}
                  </div>

                  {/* Skills / Job Tags */}
                  {Array.isArray(c.skills) && c.skills.length > 0 && (
                    <div className="created-card-skills">
                      {c.skills.map((skill, idx) => (
                        <span key={idx} className="created-card-skill-tag">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Key Metadata */}
                  <div className="created-card-meta-list">
                    {c.experienceYears != null && c.experienceYears > 0 && (
                      <div className="created-card-meta-row">
                        <span className="created-card-meta-label">Experience:</span>
                        <span className="created-card-meta-val">
                          {c.experienceYears} {c.experienceYears === 1 ? "year" : "years"}
                        </span>
                      </div>
                    )}
                    {c.area && (
                      <div className="created-card-meta-row">
                        <span className="created-card-meta-label">Location / Area:</span>
                        <span className="created-card-meta-val">{c.area}</span>
                      </div>
                    )}
                    {payStr && (
                      <div className="created-card-meta-row">
                        <span className="created-card-meta-label">Expected Pay:</span>
                        <span className="created-card-meta-val created-card-pay">{payStr}</span>
                      </div>
                    )}
                    {freeTimeStr && (
                      <div className="created-card-meta-row">
                        <span className="created-card-meta-label">Working Hours:</span>
                        <span className="created-card-meta-val">{freeTimeStr}</span>
                      </div>
                    )}
                  </div>

                  {/* Footer View Action */}
                  <div className="created-card-actions">
                    <a href={`/c/${c.id}`} className="btn btn-primary created-card-view-btn">
                      <span>View Detailed Card</span>
                      <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
