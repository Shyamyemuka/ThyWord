"use client";

import { usePathname } from "next/navigation";
import ThemeToggle from "./ThemeToggle.js";
import GradientMeshBackground from "./GradientMesh.js";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Create Card" },
  { href: "/status", label: "Status" },
];

export default function Navbar() {
  const pathname = usePathname() || "/";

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
