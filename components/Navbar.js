"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle.js";
import GradientMeshBackground from "./GradientMesh.js";
import { getOwnedCards, removeOwnedCard } from "../lib/ownedCards.js";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Create Card" },
  { href: "/status", label: "Status" },
];

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [cards, setCards] = useState([]);

  useEffect(() => {
    function loadCards() {
      const owned = getOwnedCards();
      setCards(owned);
      owned.forEach((c) => {
        if (!c?.id) return;
        fetch(`/api/cards/${c.id}`)
          .then((res) => {
            if (res.status === 404) {
              removeOwnedCard(c.id);
              setCards((prev) => prev.filter((item) => item.id !== c.id));
            }
          })
          .catch(() => {});
      });
    }

    loadCards();
    window.addEventListener("focus", loadCards);
    window.addEventListener("storage", loadCards);

    return () => {
      window.removeEventListener("focus", loadCards);
      window.removeEventListener("storage", loadCards);
    };
  }, []);

  return (
    <>
      <GradientMeshBackground />
      <ThemeToggle />
      <header className="site-nav-wrap">
        <nav className="site-nav" aria-label="Primary navigation">
          <a href="/" className="nav-brand">
            <span className="nav-brand-mark" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="22" />
              </svg>
            </span>
            <span className="nav-brand-text">ThyWord</span>
          </a>

          <div className="nav-links">
            {LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${active ? "is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  {link.label}
                </a>
              );
            })}

            {/* Created Cards navigates directly to /created-cards when clicked */}
            {cards.length > 0 && (
              <a
                href="/created-cards"
                className={`nav-link ${
                  pathname.startsWith("/created-cards") || pathname.startsWith("/my-cards")
                    ? "is-active"
                    : ""
                }`}
                title="View all cards created on this device"
              >
                <svg
                  viewBox="0 0 24 24"
                  width="14"
                  height="14"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="nav-dropdown-icon"
                  aria-hidden="true"
                  style={{ marginRight: 6 }}
                >
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <span>Created Cards</span>
                <span className="nav-cards-badge">{cards.length}</span>
              </a>
            )}
          </div>

          <div className="nav-right">
            <a href="/create" className="nav-cta-btn">
              Create Card
            </a>
          </div>
        </nav>
      </header>
    </>
  );
}
