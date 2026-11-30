import { displayDe } from "./words";
import { t } from "./i18n";
import { canSpeak } from "./fx";
import { canListen } from "./speech";
import { PERSONS, VERBS, present, perfekt, prateritum } from "../data/verbs";

export const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const pick = (arr) => arr[(Math.random() * arr.length) | 0];
/** A question label plus its string key (the key lets the UI show the English tooltip). */
const lab = (key) => ({ label: t(key), lk: key });

function distractors(word, pool, field, n = 3) {
  const same = pool.filter((w) => w.type === word.type && w[field] !== word[field] && w.key !== word.key);
  const seen = new Set([word[field].toLowerCase()]);
  const out = [];
  for (const w of shuffle(same.length >= n ? same : pool)) {
    const v = field === "de" ? displayDe(w) : w[field];
    if (seen.has(w[field].toLowerCase())) continue;
    seen.add(w[field].toLowerCase());
    out.push(v);
    if (out.length === n) break;
  }
  return out;
}

const TOKEN_RE = /^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u;
const commonPrefix = (a, b) => {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
};

/** How confidently does `token` look like a form of `word`? 0 = not at all. */
function formScore(word, token) {
  const tok = token.toLowerCase();
  const base = word.de.replace(/\(.*?\)/g, "").trim().split(/\s+/).pop().toLowerCase();
  if (!base || !tok) return 0;
  if (tok === base) return token === word.de.split(/\s+/).pop() ? 1000 : 900;
  if (word.type === "noun") {
    const pls = word.pl && word.pl !== "-" ? word.pl.split(/\s*[/,]\s*/).map((p) => p.toLowerCase()) : [];
    if (pls.includes(tok)) return 800;
    if (["s", "es", "n", "en"].some((e) => tok === base + e)) return 700;
    if (pls.some((p) => tok === p + "n")) return 700;
    return 0;
  }
  if (word.type === "verb" || word.type === "adj") {
    const stemLen = word.type === "verb" ? (base.endsWith("en") ? base.length - 2 : base.endsWith("n") ? base.length - 1 : base.length) : base.length;
    const l = commonPrefix(tok, base);
    // shares at least 4 letters AND the whole stem (so "sehen" never matches "sehr")
    if (l >= 4 && l >= stemLen && tok.length <= base.length + 3) return 100 + l;
  }
  return 0;
}

/**
 * Blank the word's form out of one of its example sentences.
 * Returns { de, en, prompt, answer } or null when no sentence has a confident match.
 */
export function blankSentence(word) {
  for (const [de, en] of shuffle(word.sentences || [])) {
    const parts = [];
    de.replace(/\S+/g, (m) => {
      const [, pre, core, post] = m.match(TOKEN_RE);
      parts.push({ pre, core, post, score: core ? formScore(word, core) : 0 });
    });
    const best = Math.max(0, ...parts.map((x) => x.score));
    if (!best) continue;
    const top = parts.filter((x) => x.score === best);
    if (top.length !== 1) continue; // the same form twice, or two forms tying: not confident
    const hit = top[0];
    if (parts.filter((x) => x.core.toLowerCase() === hit.core.toLowerCase()).length > 1) continue;
    const prompt = parts.map((x) => (x === hit ? `${x.pre}___${x.post}` : `${x.pre}${x.core}${x.post}`)).join(" ");
    return { de, en, prompt, answer: hit.core };
  }
  return null;
}

/** One of the word's sentences plus 3 distractor translations taken from other words. */
function sentenceChoice(word, pool) {
  const mine = (word.sentences || []).filter((s) => s && s[0] && s[1]);
  if (!mine.length) return null;
  const [de, en] = pick(mine);
  const seen = new Set([en.toLowerCase()]);
  const wrong = [];
  for (const w of shuffle(pool)) {
    if (w.key === word.key || !w.sentences?.length) continue;
    const t = pick(w.sentences)[1];
    if (!t || seen.has(t.toLowerCase())) continue;
    seen.add(t.toLowerCase());
    wrong.push(t);
    if (wrong.length === 3) break;
  }
  return wrong.length === 3 ? { de, en, ...choice(en, wrong) } : null;
}

function choice(correct, wrong) {
  const options = shuffle([correct, ...wrong]);
  return { options, answer: options.indexOf(correct) };
}

/** Make a question of a given kind for a word. */
export function wordQuestion(word, kind, pool, opts = {}) {
  const base = { word, key: word.key, speakText: displayDe(word) };
  switch (kind) {
    case "cloze": {
      const b = blankSentence(word);
      if (!b) return wordQuestion(word, "type", pool, opts);
      return { ...base, kind: "type", cloze: true, gap: true, ...lab("q.fill"), prompt: b.prompt, sub: b.en, answer: b.answer, sentence: [b.de, b.en], speakText: b.de, xp: 14 };
    }
    case "sentence_listen": {
      const c = sentenceChoice(word, pool);
      if (!c) return wordQuestion(word, "mc_de", pool, opts);
      return { ...base, kind: "mc", listen: true, ...lab("q.listenChoose"), prompt: "", options: c.options, answer: c.answer, sentence: [c.de, c.en], speakText: c.de, xp: 12 };
    }
    case "sentence_order": {
      const ok = (word.sentences || []).filter((s) => s[0].replace(/[,.?!]/g, "").split(/\s+/).length >= 3);
      if (!ok.length) return wordQuestion(word, "type", pool, opts);
      const [de, en] = pick(ok);
      return { ...base, kind: "order", ...lab("q.buildDe"), prompt: en, answer: de, alt: [], tiles: shuffle(de.replace(/[,.?!]/g, "").split(/\s+/)), sentence: [de, en], speakText: de, xp: 14 };
    }
    case "speak_read": {
      const mine = (word.sentences || []).filter((s) => s && s[0] && s[1]);
      if (!mine.length) return wordQuestion(word, "type", pool, opts);
      const [de, en] = pick(mine);
      return { ...base, kind: "speak", variant: "read", ...lab("q.readAloud"), prompt: de, sub: en, answer: de, sentence: [de, en], speakText: de, xp: 14 };
    }
    case "speak_say": {
      const isNoun = word.type === "noun" && word.art && !word.plOnly;
      return { ...base, kind: "speak", variant: "say", ...lab("q.sayDe"), prompt: word.en, answer: displayDe(word), article: isNoun ? word.art : null, wordDe: isNoun ? word.de : null, xp: 14 };
    }
    case "intro":
      return { ...base, kind: "intro" };
    case "mc_en":
      return { ...base, kind: "mc", ...lab("q.mean"), prompt: displayDe(word), speakPrompt: true, ...choice(word.en, distractors(word, pool, "en")), xp: 8 };
    case "mc_de":
      return { ...base, kind: "mc", ...lab("q.chooseDe"), prompt: word.en, ...choice(displayDe(word), distractors(word, pool, "de")), deOptions: true, xp: 8 };
    case "article":
      return { ...base, kind: "article", ...lab("q.article"), prompt: word.de, sub: word.en, answer: word.art, xp: 8 };
    case "plural":
      return { ...base, kind: "type", ...lab("q.plural"), prompt: `${word.art} ${word.de}`, sub: word.en, answer: word.pl, prefix: "die", xp: 12 };
    case "listen":
      return { ...base, kind: "type", ...lab("q.hear"), listen: true, prompt: "", answer: word.de, needArticle: word.type === "noun" && !word.plOnly ? word.art : null, xp: 12 };
    case "type":
    default:
      return {
        ...base,
        kind: "type",
        ...lab("q.translate"),
        prompt: word.en,
        sub: word.type === "verb" ? t("q.subVerb") : word.type === "noun" ? t("q.subNoun") : null,
        answer: word.de,
        needArticle: word.type === "noun" && !word.plOnly ? word.art : null,
        needPlural: opts.strict && word.type === "noun" && word.pl ? word.pl : null,
        xp: opts.strict ? 15 : 12,
      };
  }
}

function kindFor(word, box, opts = {}) {
  const isNoun = word.type === "noun" && word.art && !word.plOnly;
  const speak = canSpeak() && !opts.noListen;
  if (opts.strict) return "type";
  if (box >= 1 && canListen()) {
    if (box <= 3 && word.sentences?.length && Math.random() < 1 / 6) return "speak_read";
    if (box >= 4 && Math.random() < 1 / 6) return "speak_say";
  }
  if (box <= 1) return pick(isNoun ? ["mc_en", "mc_de", "article"] : ["mc_en", "mc_de"]);
  const hasS = !!word.sentences?.length;
  const cloze = hasS && !!blankSentence(word);
  if (box <= 3) return pick([...(isNoun ? ["article", "type"] : ["type"]), "mc_de", ...(speak ? ["listen"] : []), ...(cloze ? ["cloze"] : []), ...(hasS && speak ? ["sentence_listen"] : [])]);
  return pick([...(isNoun && word.pl && word.pl !== word.de ? ["plural"] : []), "type", "type", ...(speak ? ["listen"] : []), ...(cloze ? ["cloze"] : []), ...(hasS ? ["sentence_order"] : [])]);
}

/** New words from a unit: introduce, then quiz each one twice; mix in a few known ones. */
export function learnSession(unitWords, progress, pool, newCount = 6) {
  const unseen = unitWords.filter((w) => !progress[w.key]);
  const seen = unitWords.filter((w) => progress[w.key]);
  // priority 1 first, then 2, then 3; shuffled within a priority (sort is stable)
  const fresh = shuffle(unseen).sort((a, b) => (a.p ?? 2) - (b.p ?? 2)).slice(0, newCount);
  const review = shuffle(seen).sort((a, b) => progress[a.key].b - progress[b.key].b).slice(0, fresh.length ? 4 : 12);
  const qs = [];
  // introduce in pairs, then quiz
  for (let i = 0; i < fresh.length; i += 2) {
    const group = fresh.slice(i, i + 2);
    group.forEach((w) => qs.push(wordQuestion(w, "intro", pool)));
    group.forEach((w) => qs.push(wordQuestion(w, "mc_en", pool)));
  }
  const second = shuffle(fresh).map((w) => wordQuestion(w, w.type === "noun" && w.art && !w.plOnly ? pick(["article", "mc_de"]) : "mc_de", pool));
  const third = shuffle(fresh).map((w) => wordQuestion(w, "type", pool));
  const rev = review.map((w) => wordQuestion(w, kindFor(w, progress[w.key].b), pool));
  return [...qs, ...interleave(second, rev.slice(0, 2)), ...interleave(third, rev.slice(2))];
}

function interleave(a, b) {
  const out = [];
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}

/** Mixed practice from any list of words. */
export function practiceSession(words, progress, pool, { count = 12, strict = false } = {}) {
  return shuffle(words)
    .slice(0, count)
    .map((w) => wordQuestion(w, kindFor(w, progress[w.key]?.b ?? 0, { strict }), pool, { strict }));
}

export function grammarSession(lesson) {
  return shuffle(lesson.exercises).map((ex) => {
    if (ex.t === "c") {
      const correct = ex.o[ex.a];
      const options = shuffle(ex.o);
      return { kind: "mc", ...lab("q.chooseRight"), prompt: ex.q, options, answer: options.indexOf(correct), explain: ex.x, gap: true, xp: 10 };
    }
    if (ex.t === "g") return { kind: "type", ...lab("q.fill"), prompt: ex.q, answer: ex.a, explain: ex.x, gap: true, caseSensitive: true, xp: 12 };
    return { kind: "order", ...lab("q.build"), prompt: ex.q, answer: ex.a, alt: ex.alt || [], tiles: shuffle(ex.a.replace(/[,.?!]/g, "").split(" ")), explain: ex.x, xp: 12 };
  });
}

/** Verb gym: endless conjugation drill. */
export function conjQuestion(tenses = ["pres", "perf", "prat"]) {
  const verb = pick(VERBS);
  const options = tenses.filter((t) => t !== "prat" || verb.prat);
  const tense = pick(options.length ? options : ["pres"]);
  const p = (Math.random() * 6) | 0;
  let answer, label;
  if (tense === "pres") {
    answer = present(verb)[p];
    label = "Präsens";
  } else if (tense === "perf") {
    answer = perfekt(verb, p);
    label = "Perfekt";
  } else {
    answer = prateritum(verb, p);
    label = "Präteritum";
  }
  const pronoun = PERSONS[p].split("/")[0];
  return { kind: "type", label: `${label} · ${verb.en}`, prompt: `${pronoun} ___`, verb: verb.inf, sub: verb.inf, answer, caseSensitive: false, gap: true, speakText: `${pronoun} ${answer}`, xp: 0, tense };
}
