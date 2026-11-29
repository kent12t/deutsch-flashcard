import { describe, it, expect } from "vitest";
import { genderHint } from "./gender";

const n = (art, de, extra = {}) => ({ type: "noun", art, de, ...extra });

describe("genderHint", () => {
  it("die -ung", () => {
    const h = genderHint(n("die", "Zeitung"));
    expect(h.exception).toBe(false);
    expect(h.text).toMatch(/-ung.*die/);
  });
  it("das -chen", () => {
    const h = genderHint(n("das", "Mädchen"));
    expect(h).toMatchObject({ exception: false });
    expect(h.text).toMatch(/-chen.*das/);
  });
  it("der seasons and days", () => {
    expect(genderHint(n("der", "Frühling")).exception).toBe(false);
    expect(genderHint(n("der", "Montag")).text).toMatch(/der/);
  });
  it("flags exceptions to suffix rules", () => {
    const h = genderHint(n("das", "Restaurant"));
    expect(h.exception).toBe(true);
    expect(h.text).toMatch(/Exception.*-ant.*der.*das Restaurant/);
    expect(genderHint(n("die", "Firma")).exception).toBe(true);
  });
  it("flags -e exceptions but stays quiet for ordinary -e nouns", () => {
    const h = genderHint(n("der", "Name"));
    expect(h.exception).toBe(true);
    expect(h.text).toBe("Exception: most -e nouns are die, but it's der Name");
    expect(genderHint(n("die", "Lampe"))).toBeNull();
  });
  it("returns null for ruleless words, short stems and non-nouns", () => {
    expect(genderHint(n("das", "Haus"))).toBeNull();
    expect(genderHint(n("der", "Tanz"))).toBeNull();
    expect(genderHint(n("der", "Raum"))).toBeNull();
    expect(genderHint({ type: "verb", de: "gehen" })).toBeNull();
    expect(genderHint({ type: "noun", de: "Zeitung" })).toBeNull();
  });
});
