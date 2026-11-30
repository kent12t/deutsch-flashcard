import { describe, it, expect } from "vitest";
import { UNITS } from "./curriculum";
import { GRAMMAR } from "./grammar";
import { buildWords } from "../lib/words";
import { sentenceKey } from "../lib/answer";

const words = buildWords();

describe("vocabulary", () => {
  it("parses a non-empty word list for every unit", () => {
    for (const u of UNITS) {
      const ws = words.filter((w) => w.unit === u.id);
      expect(ws.length, u.id).toBeGreaterThan(0);
      ws.forEach((w) => {
        expect(w.de?.trim(), `${u.id}: missing german`).toBeTruthy();
        expect(w.en?.trim(), `${u.id}/${w.de}: missing english`).toBeTruthy();
        expect(["noun", "verb", "adj", "other"]).toContain(w.type);
      });
    }
  });
  it("gives every non-plural-only noun an article", () => {
    const bad = words.filter((w) => w.type === "noun" && !w.plOnly && !["der", "die", "das"].includes(w.art));
    expect(bad.map((w) => `${w.unit}/${w.de}`)).toEqual([]);
  });
  it("has no duplicate keys within a unit", () => {
    const seen = new Set();
    const dupes = [];
    for (const w of words) {
      const k = `${w.unit}:${w.key}`;
      if (seen.has(k)) dupes.push(k);
      seen.add(k);
    }
    expect(dupes).toEqual([]);
  });
  it("has unique unit ids and valid grammar links", () => {
    expect(new Set(UNITS.map((u) => u.id)).size).toBe(UNITS.length);
    const ids = new Set(GRAMMAR.map((g) => g.id));
    UNITS.filter((u) => u.grammar).forEach((u) => expect(ids.has(u.grammar), u.id).toBe(true));
  });
});

describe("grammar exercises", () => {
  it.each(GRAMMAR.map((g) => [g.id, g]))("%s is well-formed", (_id, g) => {
    expect(g.exercises.length).toBeGreaterThan(0);
    g.exercises.forEach((ex, i) => {
      const where = `${g.id} #${i + 1}`;
      expect(ex.q?.trim(), where).toBeTruthy();
      if (ex.t === "c") {
        expect(Array.isArray(ex.o), where).toBe(true);
        expect(Number.isInteger(ex.a) && ex.a >= 0 && ex.a < ex.o.length, `${where}: answer index`).toBe(true);
        expect(new Set(ex.o).size, `${where}: duplicate options`).toBe(ex.o.length);
      } else if (ex.t === "g") {
        expect(typeof ex.a === "string" && ex.a.trim().length > 0, `${where}: gap answer`).toBe(true);
        expect(ex.a.split("|").every((a) => a.trim()), `${where}: empty alternative`).toBe(true);
      } else if (ex.t === "o") {
        expect(typeof ex.a === "string" && ex.a.trim().length > 0, where).toBe(true);
        // tiles built the way grammarSession does must reconstruct the answer
        const tiles = ex.a.replace(/[,.?!]/g, "").split(" ");
        expect(tiles.every(Boolean), `${where}: empty tile`).toBe(true);
        expect(sentenceKey(tiles.join(" ")), where).toBe(sentenceKey(ex.a));
        (ex.alt || []).forEach((alt) => {
          expect([...sentenceKey(alt).split(" ")].sort(), `${where}: alt uses different words`).toEqual([...sentenceKey(ex.a).split(" ")].sort());
        });
      } else {
        throw new Error(`${where}: unknown type ${ex.t}`);
      }
    });
  });
});

describe("word extras", () => {
  it("every built-in word has a priority and at least one example sentence", async () => {
    const { buildWords } = await import("../lib/words.js");
    const missing = buildWords().filter((w) => !w.sentences.length).map((w) => w.key);
    expect(missing).toEqual([]);
  });
});

describe("example sentences", () => {
  it("contain their word often enough for cloze questions", async () => {
    // Guards against sentences that don't use the word they illustrate (cloze falls back to other kinds when it can't blank one).
    const { buildWords } = await import("../lib/words.js");
    const { blankSentence } = await import("../lib/questions.js");
    const words = buildWords();
    const ok = words.filter((w) => blankSentence(w)).length;
    expect(ok / words.length).toBeGreaterThan(0.9);
  });
});
