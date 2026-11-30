import { describe, it, expect } from "vitest";
import { classify, entryFor, logMistake, summarise, answerText } from "./mistakes";
import { MISTAKE_CAP, mergeStates } from "./merge";

const noun = { kind: "type", key: "das|Fenster", answer: "Fenster", needArticle: "das", word: { type: "noun" }, prompt: "window" };

describe("classify", () => {
  it("spots the right word with the wrong article", () => {
    expect(classify(noun, "der Fenster")).toBe("article");
    expect(classify(noun, "Fenster")).toBe("article");
  });
  it("spots spelling slips", () => {
    expect(classify(noun, "das Fentser")).toBe("spelling");
  });
  it("calls a different word a meaning mistake", () => {
    expect(classify(noun, "das Haus")).toBe("meaning");
  });
  it("sorts the other kinds", () => {
    expect(classify({ kind: "article" })).toBe("article");
    expect(classify({ kind: "type", prefix: "die", answer: "Häuser" }, "Hause")).toBe("plural");
    expect(classify({ kind: "order" })).toBe("order");
    expect(classify({ kind: "speak" })).toBe("speaking");
    expect(classify({ kind: "mc", listen: true })).toBe("listening");
    expect(classify({ kind: "mc", gap: true })).toBe("grammar");
    expect(classify({ kind: "mc", word: {} })).toBe("meaning");
    expect(classify({ kind: "type", verb: "gehen", answer: "gehe" }, "gehst")).toBe("verb");
  });
});

describe("entries and the log", () => {
  it("records the answer with its article", () => {
    expect(answerText(noun)).toBe("das Fenster");
    expect(answerText({ kind: "mc", options: ["a", "b"], answer: 1 })).toBe("b");
    const e = entryFor(noun, "der Fenster", 5);
    expect(e).toEqual({ t: 5, key: "das|Fenster", cat: "article", prompt: "window", given: "der Fenster", answer: "das Fenster" });
  });
  it("keeps the newest entries up to the cap", () => {
    const s = {};
    for (let i = 0; i < MISTAKE_CAP + 5; i++) logMistake(s, { t: i, key: "k" + i, cat: "meaning" });
    expect(s.mistakes.length).toBe(MISTAKE_CAP);
    expect(s.mistakes[0].t).toBe(MISTAKE_CAP + 4);
  });
});

describe("summarise", () => {
  it("counts categories and ranks words by misses", () => {
    const log = [
      { t: 3, key: "a", cat: "article", given: "der A", answer: "die A" },
      { t: 2, key: "b", cat: "spelling" },
      { t: 1, key: "a", cat: "article" },
      { t: 0, key: null, cat: "scene", given: "Ich bin eine Currywurst" },
    ];
    const s = summarise(log);
    expect(s.total).toBe(4);
    expect(s.byCat[0]).toEqual({ cat: "article", n: 2 });
    expect(s.byWord.map((w) => [w.key, w.count, w.cat])).toEqual([
      ["a", 2, "article"],
      ["b", 1, "spelling"],
    ]);
    expect(s.byWord[0].given).toBe("der A"); // the latest attempt
    expect(s.scenes.length).toBe(1);
  });
});

describe("sync merge", () => {
  it("unions the mistake logs and keeps the newer journey", () => {
    const local = { mistakes: [{ t: 2, key: "a" }, { t: 1, key: "b" }], journey: { city: "berlin", updatedAt: 10 } };
    const remote = { mistakes: [{ t: 3, key: "c" }, { t: 1, key: "b" }], journey: { city: "hamburg", updatedAt: 20 } };
    const m = mergeStates(local, remote, { today: "2026-11-30" });
    expect(m.mistakes.map((x) => x.t)).toEqual([3, 2, 1]);
    expect(m.journey.city).toBe("hamburg");
    expect(mergeStates({ journey: null }, { journey: { city: "x" } }, { today: "2026-11-30" }).journey.city).toBe("x");
  });
});
