"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { CARD_LABELS, LANGUAGES, getLangPrefix } from "../lib/i18n.js";
import { formatPay, formatTime24to12 } from "../lib/normalize.js";
import { downloadCardPng } from "../lib/card-image.js";

export default function WorkCard({
  card,
  referenceCount = 0,
  publicBaseUrl = "",
  showOpenLink = false,
}) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [cardUrl, setCardUrl] = useState("");
  const [downloading, setDownloading] = useState(false);

  const prefix = getLangPrefix(card.languageCode);
  const langLabel = LANGUAGES[card.languageCode]?.label || "English";

  useEffect(() => {
    const base = publicBaseUrl || (typeof window !== "undefined" ? window.location.origin : "");
    const url = `${base}/c/${card.id}`;
    setCardUrl(url);
    QRCode.toDataURL(url, { width: 512, margin: 1 })
      .then((dataUrl) => setQrDataUrl(dataUrl))
      .catch(() => {});
  }, [card.id, publicBaseUrl]);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      await downloadCardPng(card, qrDataUrl, referenceCount);
    } finally {
      setDownloading(false);
    }
  };

  const waShareUrl = cardUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `${card.name} - ${(card.skills || []).join(", ")}, ${card.area}. Hear spoken references: ${cardUrl}`
      )}`
    : "#";

  const rows = [
    { key: "experience", value: `${card.experienceYears} years` },
    { key: "area", value: card.area },
    {
      key: "availability",
      value: `${formatTime24to12(card.availability?.start)} to ${formatTime24to12(card.availability?.end)}`,
    },
    { key: "pay", value: formatPay(card.pay?.amount, card.pay?.unit) },
  ];

  return (
    <article className="work-card">
      <div className="work-card-header">
        <h2 className="work-card-name">{card.name}</h2>
        <p className="work-card-lang">English &bull; {langLabel}</p>
      </div>

      <div className="work-card-body">
        <div className="work-card-skills">
          {(card.skills || []).map((skill) => (
            <span key={skill} className="work-skill-chip">{skill}</span>
          ))}
        </div>

        <dl className="work-card-rows">
          {rows.map((r) => {
            const labels = CARD_LABELS[r.key] || {};
            const native = prefix !== "en" ? labels[prefix] : "";
            return (
              <div key={r.key} className="work-card-row">
                <dt>
                  <span className="label-en">{labels.en}</span>
                  {native && <span className="label-native"> &middot; {native}</span>}
                </dt>
                <dd>{r.value}</dd>
              </div>
            );
          })}
        </dl>

        {card.transcript && (
          <blockquote className="work-card-quote">
            &ldquo;{card.transcript}&rdquo;
          </blockquote>
        )}

        <div className="work-card-qr-block">
          {qrDataUrl && (
            <img src={qrDataUrl} alt={`QR code for ${card.name}'s work card`} className="work-card-qr" />
          )}
          <div className="work-card-qr-meta">
            <p className="qr-caption">Scan to hear references</p>
            <p className="ref-count">
              {referenceCount} spoken reference{referenceCount === 1 ? "" : "s"} (phone verified)
            </p>
          </div>
        </div>

        <div className="btn-row">
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleDownload}
            disabled={downloading || !qrDataUrl}
          >
            {downloading ? "Saving PNG..." : "Download card image"}
          </button>
          <a
            href={waShareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
          >
            Share on WhatsApp
          </a>
          {showOpenLink && (
            <a href={`/c/${card.id}`} className="btn btn-secondary">
              Open card page
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
