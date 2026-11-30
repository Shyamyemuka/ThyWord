import "./globals.css";
import Navbar from "../components/Navbar.js";
import RetroTvError from "../components/ui/404-error-page.jsx";

export const metadata = {
  title: "404 — Page Not Found | ThyWord",
  description: "The page you are looking for does not exist or has moved.",
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="page-shell" style={{ minHeight: "calc(100vh - 64px)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 16px" }}>
        <div style={{ width: "100%", maxWidth: "720px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
          {/* Retro TV 404 with large 404 font behind the radio */}
          <RetroTvError errorCode="404" errorMessage="NOT FOUND" />

          <div style={{ marginTop: "24px", zIndex: 10, position: "relative" }}>
            <h1 style={{ fontSize: "1.75rem", fontWeight: "700", letterSpacing: "-0.02em", color: "var(--ink)", marginBottom: "8px" }}>
              Frequency Not Found
            </h1>
            <p style={{ color: "var(--muted)", fontSize: "1rem", maxWidth: "480px", margin: "0 auto 24px auto", lineHeight: "1.6" }}>
              The page you are looking for drifted off the dial or does not exist. Let&apos;s tune back in.
            </p>

            <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
              <a href="/" className="btn btn-primary" style={{ padding: "10px 24px", borderRadius: "8px" }}>
                Return Home
              </a>
              <a href="/create" className="btn btn-outline" style={{ padding: "10px 24px", borderRadius: "8px" }}>
                Create a Card
              </a>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
