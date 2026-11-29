"use client";

import { useState, useEffect } from "react";

export default function DeleteCardButton({ cardId }) {
  const [token, setToken] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setToken(localStorage.getItem(`thyword_delete_${cardId}`) || "");
    }
  }, [cardId]);

  if (!token) return null;

  const handleDelete = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/cards/${cardId}`, {
        method: "DELETE",
        headers: { "x-delete-token": token },
      });
      const data = await res.json();
      if (!data.ok) {
        setError(data.message || "Could not delete card.");
        setBusy(false);
        return;
      }
      localStorage.removeItem(`thyword_delete_${cardId}`);
      window.location.href = "/";
    } catch {
      setError("Could not delete card.");
      setBusy(false);
    }
  };

  if (!confirming) {
    return (
      <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>
        Delete card
      </button>
    );
  }

  return (
    <div className="delete-confirm">
      <p className="error-text">Delete this card and all its references?</p>
      {error && <p className="error-text">{error}</p>}
      <div className="btn-row">
        <button type="button" className="btn btn-danger" onClick={handleDelete} disabled={busy}>
          {busy ? "Deleting..." : "Yes, delete"}
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)} disabled={busy}>
          Cancel
        </button>
      </div>
    </div>
  );
}
