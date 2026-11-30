"use client";

import { useState, useEffect } from "react";
import QRCode from "qrcode";
import { CARD_LABELS, LANGUAGES, getLangPrefix } from "../lib/i18n.js";
import { formatPay, formatTime24to12 } from "../lib/normalize.js";
import { downloadCardPng, renderCardPngBlob } from "../lib/card-image.js";
import StarRating from "./StarRating.js";

export default function WorkCard({
  card,
  referenceCount = 0,
  averageRating = null,
  publicBaseUrl = "",
  showOpenLink = false,
}) {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [cardUrl, setCardUrl] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [linkCopied, setLinkCopied] = useState(false);

  const prefix = getLangPrefix(card.languageCode);
  const langLabel = LANGUAGES[card.languageCode]?.label || "English";

  useEffect(() => {
    let base = (publicBaseUrl || (typeof window !== "undefined" ? window.location.origin : "")).trim();
    if (!base || base.includes("localhost") || base.includes("127.0.0.1")) {
      base = "https://thyword-chi.vercel.app";
    }
    if (base.endsWith("/")) base = base.slice(0, -1);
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

  const freeTimeText = `${formatTime24to12(card.availability?.start)} to ${formatTime24to12(card.availability?.end)}`;
  const payText = formatPay(card.pay?.amount, card.pay?.unit);
  const shareText = [
    `*${card.name}* — ${(card.skills || []).join(", ")}`,
    `Experience: ${card.experienceYears} years`,
    `Area: ${card.area}`,
    `Free time: ${freeTimeText}`,
    `Pay: ${payText}`,
    cardUrl ? `Hear spoken references: ${cardUrl}` : "",
  ].filter(Boolean).join("\n");

  const handleWhatsAppShare = async () => {
    setSharing(true);
    setShareNote("");
    try {
      const rendered = qrDataUrl ? await renderCardPngBlob(card, qrDataUrl, referenceCount) : null;
      if (rendered && typeof navigator !== "undefined" && navigator.share && navigator.canShare) {
        const file = new File([rendered.blob], rendered.filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: `${card.name} — ThyWord Work Card`,
            text: shareText,
          });
          return;
        }
      }

      // Desktop fallback: download the PNG card image + open WhatsApp with full details
      if (rendered) {
        const url = URL.createObjectURL(rendered.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = rendered.filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setShareNote("Card PNG saved — attach it in WhatsApp along with the message!");
      }

      if (cardUrl) {
        window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
      }
    } catch {
      // User cancelled native share sheet
    } finally {
      setSharing(false);
    }
  };

  const handleShareLink = async () => {
    if (!cardUrl) return;
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${card.name} — ThyWord Work Card`,
          text: `${card.name} — ${(card.skills || []).join(", ")}`,
          url: cardUrl,
        });
        return;
      } catch {
        // User cancelled or native share unavailable; fall back to copying link
      }
    }
    try {
      await navigator.clipboard.writeText(cardUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2500);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = cardUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        setLinkCopied(true);
        setTimeout(() => setLinkCopied(false), 2500);
      } catch { /* ignore */ }
      document.body.removeChild(ta);
    }
  };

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
            {averageRating != null && referenceCount > 0 && (
              <div style={{ marginBottom: "6px" }}>
                <StarRating value={averageRating} size={18} reviewCount={referenceCount} />
              </div>
            )}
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
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleWhatsAppShare}
            disabled={sharing || !cardUrl}
          >
            {sharing ? "Preparing..." : "Share on WhatsApp"}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={handleShareLink}
            disabled={!cardUrl}
          >
            {linkCopied ? "Link copied!" : "Share link"}
          </button>
          {showOpenLink && (
            <a href={`/c/${card.id}`} className="btn btn-secondary">
              Open card page
            </a>
          )}
        </div>
        {shareNote && <p className="lang-hint">{shareNote}</p>}
      </div>
    </article>
  );
}
