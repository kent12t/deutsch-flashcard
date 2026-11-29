import { describe, it, expect } from "vitest";
import { wordQuestion, learnSession, practiceSession } from "./questions";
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
});
