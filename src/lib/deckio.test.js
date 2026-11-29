import { describe, it, expect, afterEach, vi } from "vitest";
import { parseList, encodeDeck, decodeDeck, applyPlural } from "./deckio";

const one = (line) => {
  const r = parseList(line);
  expect(r.errors).toEqual([]);
  expect(r.words).toHaveLength(1);
  return r.words[0];
};

describe("parseList formats", () => {
  it("der Tisch, -e – table", () => {
    expect(one("der Tisch, -e – table")).toMatchObject({ de: "Tisch", art: "der", pl: "Tische", en: "table", type: "noun" });
  });
  it("der Tisch, die Tische, table", () => {
    expect(one("der Tisch, die Tische, table")).toMatchObject({ de: "Tisch", art: "der", pl: "Tische", en: "table", type: "noun" });
  });
  it("der Tisch (-e) = table", () => {
    expect(one("der Tisch (-e) = table")).toMatchObject({ de: "Tisch", art: "der", pl: "Tische", en: "table" });
  });
  it("Tisch (m), Tische - table", () => {
    expect(one("Tisch (m), Tische - table")).toMatchObject({ de: "Tisch", art: "der", pl: "Tische", en: "table", type: "noun" });
  });
  it("die Eltern (Pl.) – parents", () => {
    expect(one("die Eltern (Pl.) – parents")).toMatchObject({ de: "Eltern", art: "die", plOnly: true, pl: null, en: "parents", type: "noun" });
  });
  it("gehen – to go", () => {
    expect(one("gehen – to go")).toMatchObject({ de: "gehen", art: null, en: "to go", type: "verb" });
  });
  it("schön - beautiful", () => {
    expect(one("schön - beautiful")).toMatchObject({ de: "schön", en: "beautiful", type: "other", art: null });
  });
  it("tab separated", () => {
    expect(one("der Tisch\tTische\ttable")).toMatchObject({ de: "Tisch", art: "der", pl: "Tische", en: "table" });
    expect(one("gehen\tto go")).toMatchObject({ de: "gehen", en: "to go", type: "verb" });
  });
  it("colon and em dash separators", () => {
    expect(one("gehen: to go")).toMatchObject({ de: "gehen", en: "to go" });
    expect(one("das Buch — book")).toMatchObject({ de: "Buch", art: "das", en: "book" });
  });
  it("verbs in -eln / -ern", () => {
    expect(one("wandern – to hike").type).toBe("verb");
    expect(one("sammeln – to collect").type).toBe("verb");
  });
  it("english may contain commas after a dash", () => {
    expect(one("das Auto, -s – car, automobile").en).toBe("car, automobile");
  });
  it("skips blanks and comments, strips bullets", () => {
    const r = parseList("# Kapitel 5\n\n1. der Hund, -e – dog\n• gehen – to go\n");
    expect(r.words.map((w) => w.de)).toEqual(["Hund", "gehen"]);
    expect(r.errors).toEqual([]);
  });
});

describe("plural shorthands", () => {
  it.each([
    ["Tisch", "-e", "Tische"],
    ["Apfel", "-¨", "Äpfel"],
    ["Apfel", "¨", "Äpfel"],
    ["Haus", "-¨er", "Häuser"],
    ["Stadt", "¨-e", "Städte"],
    ["Baum", "-¨e", "Bäume"],
    ["Sohn", "-¨e", "Söhne"],
    ["Mutter", "¨", "Mütter"],
    ["Lampe", "-n", "Lampen"],
    ["Frau", "-en", "Frauen"],
    ["Auto", "-s", "Autos"],
    ["Lehrer", "-", "Lehrer"],
  ])("%s %s -> %s", (de, tok, expected) => {
    expect(applyPlural(de, tok)).toBe(expected);
  });
  it("rejects non-shorthand", () => {
    expect(applyPlural("Tisch", "Tische")).toBeNull();
  });
  it("works inline, including bare dash", () => {
    expect(one("der Lehrer, - – teacher").pl).toBe("Lehrer");
    expect(one("der Apfel, -¨ – apple").pl).toBe("Äpfel");
    expect(one("die Mutter, ¨ – mother").pl).toBe("Mütter");
  });
});

describe("errors", () => {
  it("reports lines with no translation or no German", () => {
    const r = parseList("der Tisch\ngehen – to go\n – nothing\nschön");
    expect(r.words).toHaveLength(1);
    expect(r.errors.map((e) => e.line)).toEqual([1, 3, 4]);
    expect(r.errors[0].reason).toMatch(/English/);
    expect(r.rows).toHaveLength(4);
  });
});

describe("encode / decode", () => {
  const words = [
    { de: "Tisch", en: "table", art: "der", pl: "Tische", plOnly: false, type: "noun" },
    { de: "Eltern", en: "parents", art: "die", pl: null, plOnly: true, type: "noun" },
    { de: "gehen", en: "to go", art: null, pl: null, plOnly: false, type: "verb" },
    { de: "schön", en: "beautiful", art: null, pl: null, plOnly: false, type: "other" },
  ];
  afterEach(() => vi.unstubAllGlobals());

  it("round-trips (deflate)", async () => {
    const s = await encodeDeck("Kapitel 5", words);
    expect(s).toMatch(/^z[A-Za-z0-9_-]+$/);
    expect(await decodeDeck(s)).toEqual({ name: "Kapitel 5", words });
  });
  it("round-trips without CompressionStream", async () => {
    vi.stubGlobal("CompressionStream", undefined);
    const s = await encodeDeck("Küche ä", words);
    expect(s[0]).toBe("u");
    expect(await decodeDeck(s)).toEqual({ name: "Küche ä", words });
  });
  it("rejects garbage", async () => {
    await expect(decodeDeck("")).rejects.toThrow();
    await expect(decodeDeck("xabc")).rejects.toThrow();
  });
});
