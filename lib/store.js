// lib/store.js — Atomic JSON store with file locking via promise chain
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, unlinkSync, readdirSync } from "node:fs";
import { join } from "node:path";
import crypto from "node:crypto";

const DATA_DIR = process.env.DATA_DIR || "./data";
const DB_PATH = join(DATA_DIR, "db.json");
const TMP_PATH = join(DATA_DIR, "db.json.tmp");
const SALT_PATH = join(DATA_DIR, ".salt");
const AUDIO_DIR = join(DATA_DIR, "audio");

const EMPTY_DB = { cards: {}, references: {} };

let chain = Promise.resolve();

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
  // Delete all references audio for this card
  const refs = Object.values(db.references).filter(r => r.cardId === cardId);
  for (const ref of refs) {
    try {
      const fp = join(AUDIO_DIR, ref.audioFile);
      if (existsSync(fp)) unlinkSync(fp);
    } catch { /* ignore */ }
    delete db.references[ref.id];
  }
  delete db.cards[cardId];
}
