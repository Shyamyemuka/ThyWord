// lib/ownedCards.js — Client-side device-bound card ownership manager
// Persists owned card references under 'thyword_owned_cards' in localStorage.

const STORAGE_KEY = "thyword_owned_cards";

export function getOwnedCards() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveOwnedCard({ id, name, ownerToken, createdAt }) {
  if (typeof window === "undefined" || !id || !ownerToken) return;
  try {
    const cards = getOwnedCards().filter((c) => c && c.id !== id);
    cards.unshift({
      id,
      name: (name || "Work Card").trim(),
      ownerToken: String(ownerToken).trim(),
      createdAt: createdAt || new Date().toISOString(),
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  } catch (err) {
    console.error("[saveOwnedCard error]", err);
  }
}

export function removeOwnedCard(id) {
  if (typeof window === "undefined" || !id) return;
  try {
    const cards = getOwnedCards().filter((c) => c && c.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    localStorage.removeItem(`thyword_delete_${id}`);
  } catch (err) {
    console.error("[removeOwnedCard error]", err);
  }
}

export function getOwnerToken(id) {
  if (typeof window === "undefined" || !id) return null;
  const cards = getOwnedCards();
  const match = cards.find((c) => c && c.id === id);
  if (match?.ownerToken) return match.ownerToken;

  // Check legacy localStorage token if present, migrate if found
  const legacy = localStorage.getItem(`thyword_delete_${id}`);
  if (legacy) {
    saveOwnedCard({ id, name: "My Work Card", ownerToken: legacy });
    return legacy;
  }

  return null;
}

export function hasOwnerToken(id) {
  return Boolean(getOwnerToken(id));
}
