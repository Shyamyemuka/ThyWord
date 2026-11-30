"use client";

import { useState, useEffect } from "react";
import { getOwnedCards, removeOwnedCard } from "../lib/ownedCards.js";

export default function MyCardsStrip() {
  const [cards, setCards] = useState([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const owned = getOwnedCards();
    if (owned.length === 0) return;

    setCards(owned);

    // Asynchronously verify if cards still exist; remove any that return 404
    owned.forEach((c) => {
      fetch(`/api/cards/${c.id}`)
        .then((res) => {
          if (res.status === 404) {
            removeOwnedCard(c.id);
            setCards((prev) => prev.filter((item) => item.id !== c.id));
          }
        })
        .catch(() => {});
    });
  }, []);

  if (!mounted || cards.length === 0) return null;

  return (
    <div className="my-cards-container">
      <div className="my-cards-header">
        <div className="my-cards-title-row">
          <svg
            viewBox="0 0 24 24"
            width="18"
            height="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="my-cards-icon"
            aria-hidden="true"
          >
            <rect x="2" y="5" width="20" height="14" rx="2" />
            <line x1="2" y1="10" x2="22" y2="10" />
          </svg>
          <span className="my-cards-title">Your Created Work Cards</span>
        </div>
        <span className="my-cards-count">{cards.length} on this device</span>
      </div>

      <div className="my-cards-list">
        {cards.map((c) => (
          <a
            key={c.id}
            href={`/c/${c.id}`}
            className="my-card-chip"
            title={`Open ${c.name}'s card`}
          >
            <span className="my-card-name">{c.name || "Work Card"}</span>
            <span className="my-card-action">View &rarr;</span>
          </a>
        ))}
      </div>
    </div>
  );
}
