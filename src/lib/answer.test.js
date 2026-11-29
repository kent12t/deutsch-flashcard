import { describe, it, expect } from "vitest";
import { check, alternatives, levenshtein } from "./answer";

describe("check", () => {
  it("accepts exact answers without a note", () => {
    expect(check("Tisch", "Tisch")).toEqual({ ok: true });
  });
  it("ignores punctuation and surrounding whitespace", () => {
    expect(check("  Guten Tag! ", "Guten Tag").ok).toBe(true);
  });
  it("rejects empty input", () => {
    expect(check("", "Tisch").ok).toBe(false);
    expect(check(undefined, "Tisch").ok).toBe(false);
  });
  it("accepts wrong capitalisation with a note", () => {
    const r = check("tisch", "Tisch");
    expect(r.ok).toBe(true);
    expect(r.note).toMatch(/capitals/);
  });
  it.each([
    ["Maedchen", "Mädchen"],
    ["schoen", "schön"],
    ["Tuer", "Tür"],
    ["Strasse", "Straße"],
    ["Aerger", "Ärger"],
  ])("accepts umlaut fallback %s for %s", (input, answer) => {
    const r = check(input, answer);
    expect(r.ok).toBe(true);
    expect(r.note).toMatch(/special letters/);
  });
  it("accepts a one-letter typo with a note on long words", () => {
    const t = check("Tissch", "Tisch");
    expect(t.ok).toBe(true);
    expect(t.typo).toBe(true);
    expect(t.note).toMatch(/typo/);
    expect(check("Tichs", "Tisch").ok).toBe(false); // transposition = 2 edits
  });
  it("does not allow typos on short words or when disabled", () => {
    expect(check("Hud", "Hund").ok).toBe(false);
    expect(check("Tissch", "Tisch", { typos: false }).ok).toBe(false);
  });
  it("rejects wrong answers and reports the expected one", () => {
    const r = check("Stuhl", "Tisch");
    expect(r.ok).toBe(false);
    expect(r.expected).toBe("Tisch");
  });
  it("requires the article when it is part of the answer", () => {
    expect(check("der Tisch", "der Tisch").ok).toBe(true);
    expect(check("die Tisch", "der Tisch").ok).toBe(false);
    expect(check("Tisch", "der Tisch").ok).toBe(false);
  });
  it("accepts any alternative of 'a / b'", () => {
    expect(check("Tasche", "Tasche / Beutel").ok).toBe(true);
    expect(check("Beutel", "Tasche / Beutel").ok).toBe(true);
    expect(check("Koffer", "Tasche / Beutel").ok).toBe(false);
  });
  it("accepts a list of accepted answers", () => {
    expect(check("b", ["a", "b"]).ok).toBe(true);
  });
  it("treats parenthesised parts as optional", () => {
    expect(check("Studentin", "Student(in)").ok).toBe(true);
    expect(check("Student", "Student(in)").ok).toBe(true);
    expect(check("sich waschen", "(sich) waschen").ok).toBe(true);
    expect(check("waschen", "(sich) waschen").ok).toBe(true);
  });
});

describe("alternatives", () => {
  it("splits on slash, comma and semicolon", () => {
    expect(alternatives("a / b, c; d").sort()).toEqual(["a", "b", "c", "d"]);
  });
  it("expands optional parts", () => {
    expect(alternatives("Student(in)")).toEqual(expect.arrayContaining(["Student", "Studentin"]));
  });
});

describe("levenshtein", () => {
  it("computes edit distance", () => {
    expect(levenshtein("kitten", "sitting")).toBe(3);
    expect(levenshtein("", "abc")).toBe(3);
    expect(levenshtein("abc", "abc")).toBe(0);
  });
});
