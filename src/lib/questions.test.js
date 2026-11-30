import { describe, it, expect } from "vitest";
import { wordQuestion, learnSession, practiceSession, blankSentence } from "./questions";
import { buildWords, displayDe } from "./words";

const pool = buildWords();
const nouns = pool.filter((w) => w.type === "noun" && w.art);

describe("wordQuestion mc", () => {
  it.each(["mc_en", "mc_de"])("%s options are unique and contain the answer at `answer`", (kind) => {
    for (const w of pool) {
      const q = wordQuestion(w, kind, pool);
      expect(q.kind).toBe("mc");
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.options.length).toBeGreaterThan(1);
      expect(q.options[q.answer]).toBe(kind === "mc_en" ? w.en : displayDe(w));
    }
  });
});

describe("practiceSession", () => {
  it("strict mode asks only typed questions", () => {
    const qs = practiceSession(nouns, {}, pool, { count: 20, strict: true });
    expect(qs).toHaveLength(20);
    expect(qs.every((q) => q.kind === "type")).toBe(true);
  });
});

describe("learnSession", () => {
  it("introduces every new word and quizzes it", () => {
    const unit = pool.filter((w) => w.unit === "family");
    const qs = learnSession(unit, {}, pool, 6);
    const intros = qs.filter((q) => q.kind === "intro");
    expect(intros).toHaveLength(6);
    expect(new Set(intros.map((q) => q.key)).size).toBe(6);
    const quizzed = new Set(qs.filter((q) => q.kind !== "intro").map((q) => q.key));
    intros.forEach((q) => expect(quizzed.has(q.key)).toBe(true));
  });
  it("skips intros for already-known words", () => {
    const unit = pool.filter((w) => w.unit === "family").slice(0, 3);
    const progress = Object.fromEntries(unit.map((w) => [w.key, { b: 2 }]));
    const qs = learnSession(unit, progress, pool, 6);
    expect(qs.some((q) => q.kind === "intro")).toBe(false);
  });
  it("introduces p=1 words before p=2 before p=3", () => {
    const mk = (i, p) => ({ key: `k${i}`, de: `W${i}`, en: `w${i}`, type: "other", p });
    const unit = [...[1, 2, 3, 4].map((i) => mk(i, 3)), ...[5, 6, 7].map((i) => mk(i, 1)), ...[8, 9, 10].map((i) => mk(i, 2))];
    for (let t = 0; t < 20; t++) {
      const intros = learnSession(unit, {}, unit.concat(pool), 6).filter((q) => q.kind === "intro");
      const ps = intros.map((q) => q.word.p);
      expect(ps.slice(0, 3)).toEqual([1, 1, 1]);
      expect(ps.slice(3)).toEqual([2, 2, 2]);
    }
  });
});

describe("cloze", () => {
  const mk = (over) => ({ key: "x", type: "noun", art: null, pl: null, sentences: [], ...over });
  it("blanks a noun and keeps the article", () => {
    const w = mk({ de: "Tisch", art: "der", pl: "Tische", sentences: [["Der Tisch ist groß.", "The table is big."]] });
    const q = wordQuestion(w, "cloze", pool);
    expect(q.kind).toBe("type");
    expect(q.cloze).toBe(true);
    expect(q.prompt).toBe("Der ___ ist groß.");
    expect(q.answer).toBe("Tisch");
    expect(q.sub).toBe("The table is big.");
    expect(q.speakText).toBe("Der Tisch ist groß.");
  });
  it("blanks a conjugated verb by shared prefix and keeps punctuation", () => {
    const w = mk({ de: "arbeiten", type: "verb", sentences: [["Er arbeitet heute, glaube ich.", "He works today, I think."]] });
    const q = wordQuestion(w, "cloze", pool);
    expect(q.prompt).toBe("Er ___ heute, glaube ich.");
    expect(q.answer).toBe("arbeitet");
  });
  it("does not match 'sehr' for 'sehen'", () => {
    const w = mk({ de: "sehen", type: "verb", sentences: [["Es ist sehr kalt.", "It is very cold."]] });
    expect(blankSentence(w)).toBeNull();
  });
  it("skips sentences with no confident match and falls back to type", () => {
    const w = mk({ de: "gehen", type: "verb", sentences: [["Ich fahre nach Hause.", "I drive home."]] });
    expect(blankSentence(w)).toBeNull();
    const q = wordQuestion(w, "cloze", pool);
    expect(q.cloze).toBeUndefined();
    expect(q.kind).toBe("type");
  });
  it("uses a later sentence when the first does not match", () => {
    const w = mk({ de: "Tisch", art: "der", sentences: [["Das ist gut.", "That is good."], ["Der Tisch ist neu.", "The table is new."]] });
    expect(blankSentence(w).answer).toBe("Tisch");
  });
});

describe("sentence kinds", () => {
  const withS = pool.filter((w) => w.sentences?.length);
  it("sentence_order builds tiles from the German sentence", () => {
    const w = withS.find((x) => x.sentences.some((s) => s[0].split(/\s+/).length >= 3));
    const q = wordQuestion(w, "sentence_order", pool);
    expect(q.kind).toBe("order");
    expect([...q.tiles].sort()).toEqual(q.answer.replace(/[,.?!]/g, "").split(/\s+/).sort());
  });
  it("sentence_listen offers 4 unique translations with the right one at `answer`", () => {
    const q = wordQuestion(withS[0], "sentence_listen", pool);
    expect(q.kind).toBe("mc");
    expect(q.listen).toBe(true);
    expect(new Set(q.options).size).toBe(4);
    expect(q.options[q.answer]).toBe(q.sentence[1]);
    expect(q.speakText).toBe(q.sentence[0]);
  });
});
