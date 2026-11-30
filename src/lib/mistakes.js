// Mistake diary (Notizbuch): what kind of mistake a wrong answer was, and the patterns across them.
import { levenshtein } from "./answer";
import { MISTAKE_CAP } from "./merge";

export const CATEGORIES = ["article", "plural", "spelling", "meaning", "order", "grammar", "verb", "listening", "speaking", "scene"];

const ARTICLE_RE = /^(der|die|das)\s+/i;
const norm = (s) => String(s || "").trim().toLowerCase();

/** The right answer as text, for showing next to what was given. */
export function answerText(q) {
  if (q.kind === "mc") return q.options?.[q.answer] ?? "";
  if (q.kind === "type" && q.needArticle) return `${q.needArticle} ${q.answer}`;
  return Array.isArray(q.answer) ? q.answer[0] : String(q.answer ?? "");
}

/** Which kind of mistake a wrong answer to session question `q` was. */
export function classify(q, given = "") {
  switch (q.kind) {
    case "article":
      return "article";
    case "order":
      return "order";
    case "speak":
      return "speaking";
    case "mc":
      if (q.listen) return "listening";
      return q.gap && !q.word ? "grammar" : "meaning";
    case "type": {
      if (q.verb) return "verb";
      if (q.prefix === "die") return "plural";
      if (q.gap && !q.word) return "grammar";
      const answer = Array.isArray(q.answer) ? q.answer[0] : String(q.answer ?? "");
      const bare = norm(given).replace(ARTICLE_RE, "");
      // right word, wrong or missing article
      if (q.needArticle && bare === norm(answer)) return "article";
      if (q.needPlural && bare === norm(answer)) return "plural";
      if (bare && levenshtein(bare, norm(answer)) <= 2) return "spelling";
      return q.listen ? "listening" : "meaning";
    }
    default:
      return "meaning";
  }
}

/** A diary entry for a wrong session answer. */
export function entryFor(q, given, now = Date.now()) {
  return {
    t: now,
    key: q.key || null,
    cat: classify(q, given),
    prompt: q.prompt || q.sentence?.[1] || "",
    given: given || "",
    answer: answerText(q),
  };
}

/** Add an entry, newest first, keeping the log at the cap. */
export function logMistake(s, entry) {
  if (!Array.isArray(s.mistakes)) s.mistakes = [];
  s.mistakes.unshift(entry);
  if (s.mistakes.length > MISTAKE_CAP) s.mistakes.length = MISTAKE_CAP;
}

/**
 * Patterns across the log: counts per category (most first) and the words missed,
 * most often first. Scene choices are kept apart with their explanation.
 */
export function summarise(mistakes = []) {
  const cats = {};
  const words = new Map();
  const scenes = [];
  for (const m of mistakes) {
    cats[m.cat] = (cats[m.cat] || 0) + 1;
    if (m.cat === "scene") {
      scenes.push(m);
      continue;
    }
    if (!m.key) continue;
    const w = words.get(m.key);
    if (!w) words.set(m.key, { key: m.key, count: 1, last: m.t, given: m.given, answer: m.answer, prompt: m.prompt, cats: { [m.cat]: 1 } });
    else {
      w.count++;
      w.cats[m.cat] = (w.cats[m.cat] || 0) + 1;
    }
  }
  const byCat = Object.entries(cats)
    .map(([cat, n]) => ({ cat, n }))
    .sort((a, b) => b.n - a.n);
  const byWord = [...words.values()]
    .map((w) => ({ ...w, cat: Object.entries(w.cats).sort((a, b) => b[1] - a[1])[0][0] }))
    .sort((a, b) => b.count - a.count || b.last - a.last);
  return { total: mistakes.length, byCat, byWord, scenes };
}
