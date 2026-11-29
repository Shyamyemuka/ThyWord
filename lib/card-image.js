"use client";

import { CARD_LABELS, LANGUAGES, getLangPrefix } from "./i18n.js";
import { formatPay, formatTime24to12 } from "./normalize.js";

const FONT_STACK =
  '"Noto Sans", "Noto Sans Devanagari", "Noto Sans Telugu", "Noto Sans Tamil", "Noto Sans Kannada", system-ui, sans-serif';

const SCAN_CAPTION = {
  en: "Scan to hear references",
  hi: "सिफ़ारिशें सुनने के लिए स्कैन करें",
  te: "సిఫార్సులు వినడానికి స్కాన్ చేయండి",
  ta: "பரிந்துரைகளைக் கேட்க ஸ்கேன் செய்யவும்",
  kn: "ಶಿಫಾರಸುಗಳನ್ನು ಕೇಳಲು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
};

const SCRIPT_FONT_NAME = {
  hi: "Noto Sans Devanagari",
  te: "Noto Sans Telugu",
  ta: "Noto Sans Tamil",
  kn: "Noto Sans Kannada",
  en: "Noto Sans",
};

function wrapLines(ctx, text, maxWidth, maxLines = 10) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      // If single word is wider than maxWidth, hard-break it
      if (ctx.measureText(word).width > maxWidth) {
        let slice = "";
        for (const ch of word) {
          if (ctx.measureText(slice + ch).width > maxWidth) {
            lines.push(slice);
            slice = ch;
          } else {
            slice += ch;
          }
        }
        current = slice;
      } else {
        current = word;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawChip(ctx, x, y, text) {
  ctx.font = `700 28px ${FONT_STACK}`;
  const padX = 22;
  const h = 48;
  const w = Math.min(ctx.measureText(text).width + padX * 2, 1016 - 64);
  ctx.fillStyle = "#F2A900";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 24);
  ctx.fill();
  ctx.fillStyle = "#14201F";
  ctx.fillText(text, x + padX, y + 34, w - padX * 2);
  return w;
}

export async function renderCardPngBlob(card, qrDataUrl, referenceCount = 0) {
  const prefix = getLangPrefix(card.languageCode);
  const activeFont = SCRIPT_FONT_NAME[prefix] || "Noto Sans";
  const sampleText = `${card.name || ""} ${CARD_LABELS.skills[prefix] || ""}`;

  try {
    await document.fonts.ready;
    await Promise.race([
      Promise.all([
        document.fonts.load(`700 32px "Noto Sans"`, sampleText),
        document.fonts.load(`400 32px "${activeFont}"`, sampleText),
      ]),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
  } catch {
    // Proceed with system fonts if font loading fails
  }

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");

  // White background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1080, 1350);

  // Header band 0..280
  ctx.fillStyle = "#0F4C4A";
  ctx.fillRect(0, 0, 1080, 280);

  // Name (72 px bold white, wrapped if long)
  ctx.fillStyle = "#FFFFFF";
  ctx.font = `700 72px ${FONT_STACK}`;
  const nameLines = wrapLines(ctx, card.name || "", 1016 - 64, 2);
  let nameY = nameLines.length > 1 ? 104 : 136;
  for (const line of nameLines) {
    ctx.fillText(line, 64, nameY, 1016 - 64);
    nameY += 78;
  }

  // Language subtitle
  const langLabel = LANGUAGES[card.languageCode]?.label || "English";
  ctx.fillStyle = "#E3F1EE";
  ctx.font = `400 28px ${FONT_STACK}`;
  ctx.fillText(`English • ${langLabel}`, 64, 240, 1016 - 64);

  // Skill chips starting y=312
  let chipX = 64;
  let chipY = 312;
  for (const skill of (card.skills || []).slice(0, 5)) {
    ctx.font = `700 28px ${FONT_STACK}`;
    const estW = ctx.measureText(skill).width + 44;
    if (chipX + estW > 1016 && chipX > 64) {
      chipX = 64;
      chipY += 60;
    }
    const drawnW = drawChip(ctx, chipX, chipY, skill);
    chipX += drawnW + 14;
  }

  // Detail rows
  const rows = [
    {
      en: CARD_LABELS.experience.en,
      native: CARD_LABELS.experience[prefix] || "",
      value: `${card.experienceYears} years`,
    },
    {
      en: CARD_LABELS.area.en,
      native: CARD_LABELS.area[prefix] || "",
      value: card.area || "",
    },
    {
      en: CARD_LABELS.availability.en,
      native: CARD_LABELS.availability[prefix] || "",
      value: `${formatTime24to12(card.availability?.start)} to ${formatTime24to12(card.availability?.end)}`,
    },
    {
      en: CARD_LABELS.pay.en,
      native: CARD_LABELS.pay[prefix] || "",
      value: formatPay(card.pay?.amount, card.pay?.unit),
    },
  ];

  let rowY = Math.max(460, chipY + 86);
  const rowStep = 104;
  for (const row of rows) {
    ctx.font = `400 26px ${FONT_STACK}`;
    ctx.fillStyle = "#556665";
    ctx.fillText(row.en, 64, rowY);

    if (row.native && prefix !== "en") {
      const enW = ctx.measureText(row.en).width;
      ctx.fillStyle = "#0F4C4A";
      ctx.fillText(` · ${row.native}`, 64 + enW, rowY, 1016 - (64 + enW));
    }

    ctx.font = `700 40px ${FONT_STACK}`;
    ctx.fillStyle = "#14201F";
    ctx.fillText(row.value, 64, rowY + 46, 1016 - 64);

    rowY += rowStep;
  }

  // Worker's own words (trimmed to 140 chars, max 2-3 lines)
  const rawTranscript = String(card.transcript || "").trim().slice(0, 140);
  if (rawTranscript) {
    ctx.font = `italic 28px ${FONT_STACK}`;
    ctx.fillStyle = "#556665";
    const quoteLines = wrapLines(ctx, `"${rawTranscript}"`, 1016 - 64, 2);
    let qY = Math.max(rowY + 12, 870);
    for (const line of quoteLines) {
      ctx.fillText(line, 64, qY, 1016 - 64);
      qY += 36;
    }
  }

  // Bottom block: QR 320x320 on white tile with marigold border
  const qrSize = 320;
  const qrX = 64;
  const qrY = 955;

  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#F2A900";
  ctx.lineWidth = 6;
  ctx.fillRect(qrX, qrY, qrSize, qrSize);
  ctx.strokeRect(qrX, qrY, qrSize, qrSize);

  if (qrDataUrl) {
    await new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, qrX + 12, qrY + 12, qrSize - 24, qrSize - 24);
        resolve();
      };
      img.onerror = resolve;
      img.src = qrDataUrl;
    });
  }

  // Caption beside QR
  const capX = qrX + qrSize + 36;
  const capMaxW = 1016 - capX;
  ctx.fillStyle = "#0F4C4A";
  ctx.font = `700 32px ${FONT_STACK}`;
  const capEnLines = wrapLines(ctx, SCAN_CAPTION.en, capMaxW, 2);
  let capY = qrY + 70;
  for (const line of capEnLines) {
    ctx.fillText(line, capX, capY, capMaxW);
    capY += 40;
  }

  if (prefix !== "en" && SCAN_CAPTION[prefix]) {
    ctx.fillStyle = "#14201F";
    ctx.font = `400 28px ${FONT_STACK}`;
    const capNatLines = wrapLines(ctx, SCAN_CAPTION[prefix], capMaxW, 2);
    capY += 8;
    for (const line of capNatLines) {
      ctx.fillText(line, capX, capY, capMaxW);
      capY += 36;
    }
  }

  ctx.fillStyle = "#556665";
  ctx.font = `700 28px ${FONT_STACK}`;
  const refLabel = `${referenceCount} spoken reference${referenceCount === 1 ? "" : "s"} (phone verified)`;
  const refLines = wrapLines(ctx, refLabel, capMaxW, 2);
  capY += 20;
  for (const line of refLines) {
    ctx.fillText(line, capX, capY, capMaxW);
    capY += 36;
  }

  // Footer
  ctx.fillStyle = "#0F4C4A";
  ctx.font = `700 28px ${FONT_STACK}`;
  ctx.fillText("ThyWord", 64, 1318);

  // Export PNG
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return null;
  const safeName = String(card.name || "worker").trim().replace(/\s+/g, "-").toLowerCase() || "worker";
  return { blob, filename: `thyword-card-${safeName}.png` };
}

export async function downloadCardPng(card, qrDataUrl, referenceCount = 0) {
  const result = await renderCardPngBlob(card, qrDataUrl, referenceCount);
  if (!result) return;
  const url = URL.createObjectURL(result.blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = result.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
