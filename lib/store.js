// lib/store.js — Dual-mode storage adapter
// Primary: Locked-down Supabase Edge Function (`thyword-store`) using SUPABASE_PUBLISHABLE_KEY
// Fallback: Local DATA_DIR atomic JSON + filesystem storage when Supabase env vars are unset

import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";

const DATA_DIR = process.env.DATA_DIR || "./data";
const DB_PATH = join(DATA_DIR, "db.json");
const TMP_PATH = join(DATA_DIR, "db.json.tmp");
const SALT_PATH = join(DATA_DIR, ".salt");
const AUDIO_DIR = join(DATA_DIR, "audio");

const EMPTY_DB = { cards: {}, references: {} };
let chain = Promise.resolve();

// ---------------------------------------------------------------------------
// Supabase Edge Function Helper (Server-only, uses public publishable key)
// ---------------------------------------------------------------------------
export function isSupabaseActive() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return Boolean(url && key);
}

function getEdgeFunctionUrl() {
  const base = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  return `${base}/functions/v1/thyword-store`;
}

function getEdgeHeaders(extra = {}) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || "";
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    ...extra,
  };
}

async function callEdgeJson(payload) {
  const res = await fetch(getEdgeFunctionUrl(), {
    method: "POST",
    headers: getEdgeHeaders({ "Content-Type": "application/json" }),
    body: JSON.stringify(payload),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ ok: false, error: "invalid_json" }));
  return { status: res.status, ...data };
}

async function callEdgeForm(formData) {
  const res = await fetch(getEdgeFunctionUrl(), {
    method: "POST",
    headers: getEdgeHeaders(),
    body: formData,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ ok: false, error: "invalid_json" }));
  return { status: res.status, ...data };
}

// ---------------------------------------------------------------------------
// Local File Storage Helpers
// ---------------------------------------------------------------------------
function ensureDirs() {
  mkdirSync(DATA_DIR, { recursive: true });
  mkdirSync(AUDIO_DIR, { recursive: true });
}

function readDB() {
  ensureDirs();
  try {
    const raw = readFileSync(DB_PATH, "utf-8");
    const db = JSON.parse(raw);
    if (!db.cards) db.cards = {};
    if (!db.references) db.references = {};
    return db;
  } catch {
    return { ...EMPTY_DB, cards: {}, references: {} };
  }
}

function writeDB(db) {
  ensureDirs();
  writeFileSync(TMP_PATH, JSON.stringify(db, null, 2), "utf-8");
  renameSync(TMP_PATH, DB_PATH);
}

export function withDB(fn) {
  chain = chain.then(() => {
    const db = readDB();
    const result = fn(db);
    writeDB(db);
    return result;
  });
  return chain;
}

export function readOnly(fn) {
  return fn(readDB());
}

export function genId() {
  return crypto.randomBytes(5).toString("hex");
}

export function genToken() {
  return crypto.randomBytes(16).toString("hex");
}

export function genOwnerToken() {
  return crypto.randomBytes(32).toString("hex");
}

export function hashOwnerToken(token) {
  if (!token) return "";
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

export function hashEmployerPhone(normalizedPhone) {
  if (!normalizedPhone) return "";
  return crypto.createHash("sha256").update(String(normalizedPhone)).digest("hex");
}

export function safeTimingCompare(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getSalt() {
  ensureDirs();
  if (!existsSync(SALT_PATH)) {
    const salt = crypto.randomBytes(16).toString("hex");
    writeFileSync(SALT_PATH, salt, "utf-8");
    return salt;
  }
  return readFileSync(SALT_PATH, "utf-8").trim();
}

export function hashPhone(cardId, phone) {
  const salt = getSalt();
  return crypto.createHash("sha256").update(`${salt}:${cardId}:${phone}`).digest("hex");
}

export function audioDir() {
  ensureDirs();
  return AUDIO_DIR;
}

export function audioPath(filename) {
  return join(AUDIO_DIR, filename);
}

export function deleteCardFiles(cardId, db) {
  const refs = Object.values(db.references).filter((r) => r.cardId === cardId || r.worker_id === cardId);
  for (const ref of refs) {
    try {
      const file = ref.audioFile || ref.audio_path;
      if (file) {
        const fp = join(AUDIO_DIR, file);
        if (existsSync(fp)) unlinkSync(fp);
      }
    } catch { /* ignore */ }
    delete db.references[ref.id];
  }
  delete db.cards[cardId];
}

// ---------------------------------------------------------------------------
// Unified Dual-Mode API Storage Operations
// ---------------------------------------------------------------------------

/**
 * Creates a worker card via Supabase Edge Function (or local fallback).
 */
export async function createWorkerCard(cardData, ownerToken) {
  const ownerTokenHash = hashOwnerToken(ownerToken);

  if (isSupabaseActive()) {
    const res = await callEdgeJson({
      action: "create_worker",
      worker: {
        id: cardData.id,
        name: cardData.name,
        skills: cardData.skills || [],
        experience_years: cardData.experienceYears,
        area: cardData.area,
        availability: cardData.availability || {},
        pay_amount: cardData.pay?.amount || 0,
        pay_unit: cardData.pay?.unit || "month",
        phone: cardData.phone,
        language_code: cardData.languageCode || "hi-IN",
        transcript: cardData.transcript || "",
        owner_token_hash: ownerTokenHash,
        created_at: cardData.createdAt || new Date().toISOString(),
      },
    });

    if (!res.ok) {
      throw new Error(res.message || res.error || "Edge function create_worker failed");
    }

    return { ok: true, id: cardData.id, ownerToken, cardPath: `/c/${cardData.id}` };
  }

  // Local fallback
  return withDB((db) => {
    db.cards[cardData.id] = {
      ...cardData,
      owner_token_hash: ownerTokenHash,
      deleteToken: ownerToken,
    };
    return { ok: true, id: cardData.id, ownerToken, cardPath: `/c/${cardData.id}` };
  });
}

/**
 * Fetches a worker card with its references.
 * Explicitly strips owner_token_hash and phone_hash.
 */
export async function getWorkerCard(id) {
  if (isSupabaseActive()) {
    const res = await callEdgeJson({ action: "get_worker", id });
    if (!res.ok || !res.card) return null;
    return { card: res.card, references: res.references || [] };
  }

  // Local fallback
  return readOnly((db) => {
    const card = db.cards[id];
    if (!card) return null;

    // Strip owner_token_hash and deleteToken
    const { owner_token_hash, deleteToken, ...safeCard } = card;

    const refs = Object.values(db.references)
      .filter((r) => r.cardId === id || r.worker_id === id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(({ phoneHash, phone_hash, ...rest }) => ({
        ...rest,
        audioUrl: rest.audio_url || (rest.audioFile ? `/api/audio/${rest.audioFile}` : ""),
      }));

    return { card: safeCard, references: refs };
  });
}

/**
 * Deletes a card and its associated audio references.
 * Strictly checks owner_token.
 */
export async function deleteWorkerCard(id, providedToken) {
  if (!providedToken) {
    return { ok: false, error: "forbidden" };
  }

  const providedHash = hashOwnerToken(providedToken);

  if (isSupabaseActive()) {
    const res = await callEdgeJson({
      action: "delete_worker",
      id,
      owner_token_hash: providedHash,
    });
    if (!res.ok) {
      return { ok: false, error: res.error || "forbidden" };
    }
    return { ok: true };
  }

  // Local fallback
  return withDB((db) => {
    const card = db.cards[id];
    if (!card) return { ok: false, error: "not_found" };

    const storedHash = card.owner_token_hash;
    const matchesHash = storedHash ? safeTimingCompare(providedHash, storedHash) : false;
    const matchesLegacy = card.deleteToken ? safeTimingCompare(providedToken, card.deleteToken) : false;

    if (!matchesHash && !matchesLegacy) {
      return { ok: false, error: "forbidden" };
    }

    deleteCardFiles(id, db);
    return { ok: true };
  });
}

/**
 * Checks if a reference from this phone_hash already exists for this worker.
 */
export async function isReferenceDuplicate(workerId, phoneHash) {
  if (isSupabaseActive()) {
    const res = await callEdgeJson({
      action: "check_duplicate_reference",
      workerId,
      phoneHash,
    });
    return Boolean(res.duplicate);
  }

  return readOnly((db) => {
    return Object.values(db.references).some(
      (r) =>
        (r.cardId === workerId || r.worker_id === workerId) &&
        (r.phoneHash === phoneHash || r.phone_hash === phoneHash)
    );
  });
}

/**
 * Saves reference audio to Supabase Storage via Edge Function (or local disk) and inserts reference row.
 */
export async function saveReferenceAudioAndRecord({
  workerId,
  phoneHash,
  employerPhone,
  audioBytes,
  audioMime,
  transcript,
  languageCode,
  durationS,
  monthsWorked,
  employerLocality,
  reviewerName,
  rating,
}) {
  const refId = genId();
  const mime = audioMime || "audio/webm";
  const extMap = {
    "audio/webm": "webm",
    "audio/mp4": "mp4",
    "audio/ogg": "ogg",
    "audio/wav": "wav",
    "audio/mpeg": "mp3",
  };
  const ext = extMap[mime.split(";")[0]] || "webm";
  const filename = `${refId}.${ext}`;

  if (isSupabaseActive()) {
    const form = new FormData();
    form.append("action", "create_reference");
    form.append("id", refId);
    form.append("workerId", workerId);
    form.append("phoneHash", phoneHash);
    if (employerPhone) form.append("employerPhone", employerPhone);
    form.append("transcript", String(transcript || "").slice(0, 1000));
    form.append("languageCode", languageCode || "hi-IN");
    form.append("durationS", String(Math.round(durationS || 0)));
    if (monthsWorked != null && monthsWorked !== "") {
      form.append("monthsWorked", String(monthsWorked));
    }
    if (employerLocality) {
      form.append("employerLocality", String(employerLocality).trim());
    }
    if (reviewerName) {
      form.append("reviewerName", String(reviewerName).trim().slice(0, 60));
    }
    if (rating != null && rating !== "") {
      form.append("rating", String(rating));
    }
    form.append("audio", new Blob([audioBytes], { type: mime }), filename);

    const res = await callEdgeForm(form);
    if (!res.ok) {
      const err = new Error(res.message || res.error || "Edge function create_reference failed");
      err.status = res.status;
      err.code = res.error;
      throw err;
    }

    return { ok: true, referenceId: res.referenceId || refId, audioUrl: res.audioUrl };
  }

  // Local fallback
  ensureDirs();
  const filePath = audioPath(filename);
  writeFileSync(filePath, audioBytes);

  await withDB((db) => {
    db.references[refId] = {
      id: refId,
      cardId: workerId,
      worker_id: workerId,
      audioFile: filename,
      audio_url: `/api/audio/${filename}`,
      audio_path: filename,
      transcript: String(transcript || "").slice(0, 1000),
      languageCode: languageCode || "hi-IN",
      durationS: Math.round(durationS || 0),
      monthsWorked: monthsWorked != null && monthsWorked !== "" ? Number(monthsWorked) : null,
      employerLocality: employerLocality ? String(employerLocality).trim() : null,
      reviewerName: reviewerName ? String(reviewerName).trim().slice(0, 60) : "",
      rating: rating != null && rating !== "" ? Number(rating) : 5,
      phoneHash: phoneHash,
      phone_hash: phoneHash,
      createdAt: new Date().toISOString(),
    };
  });

  return { ok: true, referenceId: refId, audioUrl: `/api/audio/${filename}` };
}
