"use client";

import { useState, useEffect } from "react";
import { getOwnerToken, saveOwnedCard, removeOwnedCard } from "../lib/ownedCards.js";

export default function DeleteCardButton({ cardId, cardName = "" }) {
  const [token, setToken] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !cardId) return;

    // Check for private backup link in URL query: ?key=<owner_token>
    const urlParams = new URLSearchParams(window.location.search);
    const keyFromUrl = urlParams.get("key");

    if (keyFromUrl) {
      saveOwnedCard({
        id: cardId,
        name: cardName || "My Card",
        ownerToken: keyFromUrl,
      });

      // Immediately remove ?key= from browser address bar so private token is not accidentally shared
      urlParams.delete("key");
      const remainingQuery = urlParams.toString() ? `?${urlParams.toString()}` : "";
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname + remainingQuery
      );
    }

    const currentToken = getOwnerToken(cardId);
    setToken(currentToken || "");
  }, [cardId, cardName]);

  // Public visitors without the owner token see strictly zero delete or private link controls
  if (!token) return null;

  const handleCopyPrivateLink = async () => {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const privateUrl = `${origin}/c/${cardId}?key=${token}`;
      await navigator.clipboard.writeText(privateUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 3000);
    } catch {
      setError("Could not copy link to clipboard.");
    }
  };

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/cards/${cardId}`, {
        method: "DELETE",
        headers: {
          "x-owner-token": token,
          "x-delete-token": token,
        },
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.message || "Could not delete card.");
        setBusy(false);
        return;
      }
      removeOwnedCard(cardId);
      window.location.href = "/";
    } catch {
      setError("Could not delete card.");
      setBusy(false);
    }
  };

  return (
    <div className="owner-controls-card">
      <div className="owner-controls-header">
        <span className="owner-badge">Card Owner Controls</span>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={handleCopyPrivateLink}
          title="Save this link to manage your card from another device"
        >
          {copiedLink ? "✓ Link Copied!" : "Copy Private Manage Link"}
        </button>
      </div>
      <p className="owner-note">
        Private link for your own device only. Keep it safe to delete or manage your card later.
      </p>

      {!confirming ? (
        <div className="owner-actions">
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => setConfirming(true)}
          >
            Delete card
          </button>
        </div>
      ) : (
        <div className="delete-confirm">
          <p className="error-text">Delete this card and all its spoken references?</p>
          {error && <p className="error-text">{error}</p>}
          <div className="btn-row">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleDelete}
              disabled={busy}
            >
              {busy ? "Deleting..." : "Yes, delete permanently"}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setConfirming(false)}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
