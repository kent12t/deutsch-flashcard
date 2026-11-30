// Deck import/export: parse pasted vocabulary lists and share decks by link.
import { t } from "./i18n";

export const DEFAULT_DECK = "My words";
export const deckOf = (w) => (w && w.deck) || DEFAULT_DECK;

const ARTICLES = ["der", "die", "das"];
const GENDER_MARK = { m: "der", f: "die", n: "das" };
const MAX_WORDS = 500;

// ── plural shorthands ──────────────────────────────────────────────────
function umlautLast(s) {
  let last = null;
  for (const m of s.matchAll(/au|a|o|u/gi)) last = m;
  if (!last) return s;
  const map = { a: "ä", o: "ö", u: "ü", au: "äu" };
  const raw = last[0];
  let rep = map[raw.toLowerCase()];
  if (raw[0] === raw[0].toUpperCase()) rep = rep[0].toUpperCase() + rep.slice(1);
  return s.slice(0, last.index) + rep + s.slice(last.index + raw.length);
}

const SHORTHAND = /^(¨?)[-–]?(¨?)(e|en|n|s|er|nen)?$/;

/** Returns the plural for a shorthand token (`-e`, `-¨e`, `¨`, `-`…), or null if it is not one. */
export function applyPlural(de, token) {
  const t = token.replace(/\s+/g, "");
  if (!t) return null;
  const m = t.match(SHORTHAND);
  if (!m) return null;
  const uml = m[1] || m[2];
  const suffix = m[3] || "";
  if (!uml && !suffix && !/^[-–]$/.test(t)) return null;
  return (uml ? umlautLast(de) : de) + suffix;
}

// ── line parsing ───────────────────────────────────────────────────────
const SEP = /\s+[–—-]\s+|[–—]|\s*=\s*|:\s+/g;

function splitLine(line) {
  if (line.includes("\t")) {
    const f = line.split("\t").map((x) => x.trim()).filter(Boolean);
    if (f.length === 1) return { left: f[0], en: "" };
    if (f.length === 2) return { left: f[0], en: f[1] };
    return { left: `${f[0]}, ${f[1]}`, en: f.slice(2).join(", ") };
  }
  for (const m of line.matchAll(SEP)) {
    const before = line.slice(0, m.index).trimEnd();
    if (before.endsWith(",")) continue; // dash is a plural shorthand
    return { left: before, en: line.slice(m.index + m[0].length).trim() };
  }
  const parts = line.split(",").map((x) => x.trim());
  if (parts.length === 1) return { left: parts[0], en: "" };
  if (parts.length === 2) return { left: parts[0], en: parts[1] };
  return { left: `${parts[0]}, ${parts[1]}`, en: parts.slice(2).join(", ") };
}

function parseWord(line) {
  const { left, en } = splitLine(line);
  const [headRaw, ...rest] = left.split(",");
  let head = headRaw.trim();
  let plTok = rest.join(",").trim();
  let art = null;
  let plOnly = false;

  // parenthesised hints: (m) (f) (n) (Pl.) (-e)
  head = head
    .replace(/\(([^)]*)\)/g, (_, inner) => {
      const x = inner.trim();
      const low = x.toLowerCase().replace(/\.$/, "");
      if (GENDER_MARK[low]) art = GENDER_MARK[low];
      else if (low === "pl" || low === "plural") plOnly = true;
      else if (!plTok) plTok = x;
      return " ";
    })
    .replace(/\s+/g, " ")
    .trim();

  const am = head.match(/^(der|die|das)\s+(.+)$/i);
  if (am) {
    art = am[1].toLowerCase();
    head = am[2].trim();
  }
  if (plOnly && !art) art = "die";
  if (!head) return { error: t("decks.errNoGerman") };
  if (!en) return { error: t("decks.errNoEnglish") };

  const w = { de: head, en, art: art || null, pl: null, plOnly: false, type: "other" };
  if (art) {
    w.type = "noun";
    if (plOnly) w.plOnly = true;
    else if (plTok) w.pl = applyPlural(head, plTok) ?? (plTok.replace(/^die\s+/i, "").trim() || null);
  } else if (/(en|eln|ern)$/i.test(head) && !/\s\S+\s/.test(head)) {
    w.type = "verb";
  }
  return { word: w };
}

/** Parse a pasted list. `rows` has one entry per non-empty line (for the preview table). */
export function parseList(text) {
  const words = [];
  const errors = [];
  const rows = [];
  String(text || "")
    .split(/\r?\n/)
    .forEach((raw, i) => {
      const line = raw.replace(/^\s*(?:[•*·]|\d+[.)])\s+/, "").trim();
      if (!line || line.startsWith("#") || line.startsWith("//")) return;
      const r = parseWord(line);
      if (r.error) {
        errors.push({ line: i + 1, text: raw.trim(), reason: r.error });
        rows.push({ line: i + 1, text: raw.trim(), error: r.error, word: null });
      } else {
        words.push(r.word);
        rows.push({ line: i + 1, text: raw.trim(), error: null, word: r.word });
      }
    });
  return { words, errors, rows };
}

// ── share links ────────────────────────────────────────────────────────
const TYPE_CODE = { noun: "n", verb: "v", adj: "a", other: "o" };
const CODE_TYPE = { n: "noun", v: "verb", a: "adj", o: "other" };

function toB64Url(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64Url(str) {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}
async function pipe(bytes, stream) {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
}

/** Compact JSON → deflate (when available) → base64url. Prefix "z" = deflated, "u" = plain. */
export async function encodeDeck(name, words) {
  const rows = words.map((w) => [w.de, w.en, w.art || "", w.pl || "", TYPE_CODE[w.type] || "o", w.plOnly ? 1 : 0]);
  const bytes = new TextEncoder().encode(JSON.stringify([1, name || DEFAULT_DECK, rows]));
  if (typeof CompressionStream !== "undefined") {
    try {
      return "z" + toB64Url(await pipe(bytes, new CompressionStream("deflate-raw")));
    } catch {
      /* fall through to uncompressed */
    }
  }
  return "u" + toB64Url(bytes);
}

const clean = (v, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Inverse of encodeDeck. Throws on malformed input. Returns `{ name, words }`. */
export async function decodeDeck(str) {
  const s = String(str || "").trim();
  if (s.length < 2) throw new Error("Empty deck link");
  let bytes = fromB64Url(s.slice(1));
  if (s[0] === "z") {
    if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot open compressed deck links");
    bytes = await pipe(bytes, new DecompressionStream("deflate-raw"));
  } else if (s[0] !== "u") throw new Error("Unknown deck format");
  const data = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(data) || data[0] !== 1 || !Array.isArray(data[2])) throw new Error("Unknown deck format");
  const words = [];
  for (const r of data[2].slice(0, MAX_WORDS)) {
    if (!Array.isArray(r)) continue;
    const de = clean(r[0]);
    const en = clean(r[1]);
    if (!de || !en) continue;
    const art = ARTICLES.includes(r[2]) ? r[2] : null;
    words.push({ de, en, art, pl: clean(r[3]) || null, plOnly: r[5] === 1, type: art ? "noun" : CODE_TYPE[r[4]] || "other" });
  }
  if (!words.length) throw new Error("No words in this deck");
  return { name: clean(data[1], 60) || DEFAULT_DECK, words };
}

/** Full share URL for a deck. */
export async function deckLink(name, words) {
  const base = typeof location !== "undefined" ? location.origin + location.pathname : "";
  return `${base}#deck=${await encodeDeck(name, words)}`;
}
