import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { STRINGS } from "../i18n/strings";
import { t, uiLang, currentLevel } from "./i18n";
import { ACHIEVEMENTS, questsFor } from "./store";
import { buildWords } from "./words";
import { UNITS } from "../data/curriculum";
import { STORIES } from "../data/stories";

const base = (over = {}) => ({
  startLevel: "A1",
  words: {},
  grammar: {},
  stories: {},
  custom: [],
  settings: { uiLang: "auto" },
  days: {},
  goal: 50,
  ...over,
});

/** A state where every unit up to and including `lastUnitIdx` is complete. */
function progressedThrough(lastUnitIdx, over = {}) {
  const words = {};
  const grammar = {};
  const stories = {};
  const all = buildWords([]);
  UNITS.slice(0, lastUnitIdx + 1).forEach((u) => {
    all.filter((w) => w.unit === u.id).forEach((w) => (words[w.key] = { c: 1, b: 1 }));
    grammar[u.grammar] = { done: true };
    if (STORIES[u.id]) stories[u.id] = { done: true };
  });
  return base({ words, grammar, stories, ...over });
}

describe("string table", () => {
  it("has both en and de for every key", () => {
    for (const [key, row] of Object.entries(STRINGS)) {
      expect(typeof row.en, key).toBe("string");
      expect(typeof row.de, key).toBe("string");
      expect(row.en.trim(), key).not.toBe("");
      expect(row.de.trim(), key).not.toBe("");
    }
  });

  it("keeps placeholders identical in both languages", () => {
    const vars = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(",");
    for (const [key, row] of Object.entries(STRINGS)) expect(vars(row.de), key).toBe(vars(row.en));
  });

  it("covers every quest and achievement", () => {
    const quests = new Set();
    for (let d = 1; d <= 28; d++) questsFor(base(), `2025-03-${String(d).padStart(2, "0")}`).forEach((q) => quests.add(q.id));
    const journey = { ...base(), journey: {} };
    for (let d = 1; d <= 28; d++) questsFor(journey, `2025-03-${String(d).padStart(2, "0")}`).forEach((q) => quests.add(q.id));
    for (const id of quests) {
      expect(STRINGS[`quest.${id}`], id).toBeTruthy();
      expect(STRINGS[`tg.${id}`], id).toBeTruthy();
    }
    for (const a of ACHIEVEMENTS) expect(STRINGS[`ach.${a.id}`], a.id).toBeTruthy();
    for (let i = 0; i < 8; i++) expect(STRINGS[`fb.praise${i}`]).toBeTruthy();
  });
});

describe("t()", () => {
  it("interpolates {name} placeholders", () => {
    expect(t("home.due", { n: 3 }, "en")).toBe("3 due");
    expect(t("home.due", { n: 3 }, "de")).toBe("3 fällig");
    expect(t("unit.completedBest", { pct: 80 }, "en")).toBe("Completed · best 80%");
  });
  it("leaves unknown placeholders alone and falls back to the key", () => {
    expect(t("home.due", {}, "en")).toBe("{n} due");
    expect(t("no.such.key", null, "de")).toBe("no.such.key");
  });
  it("uses German labels for the question types", () => {
    expect(t("q.translate", null, "de")).toBe("Übersetze ins Deutsche");
    expect(t("q.hear", null, "de")).toBe("Tippe, was du hörst");
  });
});

describe("uiLang()", () => {
  it("respects an explicit choice", () => {
    expect(uiLang(base({ settings: { uiLang: "de" } }))).toBe("de");
    expect(uiLang(progressedThrough(UNITS.length - 1, { settings: { uiLang: "en" } }))).toBe("en");
  });
  it("is English for a fresh A1 profile (also when the setting is missing)", () => {
    expect(uiLang(base())).toBe("en");
    expect(uiLang(base({ settings: {} }))).toBe("en");
    expect(currentLevel(base())).toBe("A1");
  });
  it("switches from A1 to A2 once the A1 units are done", () => {
    const lastA1 = UNITS.map((u) => u.level).lastIndexOf("A1");
    const almost = progressedThrough(lastA1 - 1);
    expect(uiLang(almost)).toBe("en");
    const done = progressedThrough(lastA1);
    expect(currentLevel(done)).toBe("A2");
    expect(uiLang(done)).toBe("de");
  });
  it("is German straight away when the learner starts at A2", () => {
    expect(uiLang(base({ startLevel: "A2" }))).toBe("de");
  });
});

describe("source scan", () => {
  const files = [];
  (function walk(dir) {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f);
      if (statSync(p).isDirectory()) {
        if (!p.endsWith("data") && !p.endsWith("i18n")) walk(p);
      } else if (/\.js$/.test(f) && !/\.test\.js$/.test(f)) files.push(p);
    }
  })("src");

  const prefixes = new Set(Object.keys(STRINGS).map((k) => k.split(".")[0]));
  const fixedKey = new RegExp(`^(?:${[...prefixes].join("|")})\\.[A-Za-z0-9]+$`);

  it("only uses keys that exist in the table", () => {
    const missing = [];
    for (const file of files) {
      const src = readFileSync(file, "utf8");
      // t("key"), tr("key"), lab("key"), <T k="key" />
      for (const m of src.matchAll(/(?:\bt|\btr|\blab)\(\s*"([^"]+)"/g)) if (!STRINGS[m[1]]) missing.push(`${file}: ${m[1]}`);
      for (const m of src.matchAll(/\bk="([^"]+)"/g)) if (!STRINGS[m[1]]) missing.push(`${file}: ${m[1]}`);
      // any other string literal that looks like a key of ours (k={cond ? "a.b" : "c.d"}, data tables)
      for (const m of src.matchAll(/"([a-z]+\.[A-Za-z0-9]+)"/g)) if (fixedKey.test(m[1]) && !STRINGS[m[1]]) missing.push(`${file}: ${m[1]}`);
    }
    expect(missing).toEqual([]);
  });

  it("scans a sensible number of files and keys", () => {
    expect(files.length).toBeGreaterThan(10);
    expect(Object.keys(STRINGS).length).toBeGreaterThan(200);
  });
});
