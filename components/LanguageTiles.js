"use client";

const TILES = [
  { code: "en-IN", label: "English", name: "English" },
  { code: "hi-IN", label: "हिंदी", name: "Hindi" },
  { code: "te-IN", label: "తెలుగు", name: "Telugu" },
  { code: "ta-IN", label: "தமிழ்", name: "Tamil" },
  { code: "kn-IN", label: "ಕನ್ನಡ", name: "Kannada" },
];

export default function LanguageTiles({ selected, onSelect, showAutoHint = false }) {
  return (
    <div className="lang-section">
      <div className="lang-tiles" role="group" aria-label="Language selection">
        {TILES.map((tile) => {
          const isSelected = selected === tile.code;
          return (
            <button
              key={tile.code}
              type="button"
              className={`lang-tile ${isSelected ? "is-selected" : ""}`}
              aria-pressed={isSelected}
              aria-label={tile.name}
              onClick={() => onSelect(isSelected ? "" : tile.code)}
            >
              {tile.label}
            </button>
          );
        })}
      </div>
      {!selected && showAutoHint && (
        <p className="lang-hint">Pick your language for better results</p>
      )}
    </div>
  );
}
