import { describe, it, expect } from "vitest";
import { STORIES } from "./stories";
import { UNITS } from "./curriculum";

describe("unit stories", () => {
  it("only targets real units", () => {
    const ids = new Set(UNITS.map((u) => u.id));
    Object.keys(STORIES).forEach((id) => expect(ids.has(id), id).toBe(true));
  });
  it("covers every A1 unit", () => {
    UNITS.filter((u) => u.level === "A1").forEach((u) => expect(STORIES[u.id], u.id).toBeTruthy());
  });
  for (const [id, s] of Object.entries(STORIES)) {
    describe(id, () => {
      it("has title and setting", () => {
        expect(s.title?.trim()).toBeTruthy();
        expect(s.setting?.trim()).toBeTruthy();
      });
      it("has 8-12 lines between exactly 2 speakers", () => {
        expect(s.lines.length).toBeGreaterThanOrEqual(8);
        expect(s.lines.length).toBeLessThanOrEqual(12);
        expect(new Set(s.lines.map((l) => l.who)).size).toBe(2);
        s.lines.forEach((l, i) => {
          expect(l.who?.trim(), `line ${i} who`).toBeTruthy();
          expect(l.de?.trim(), `line ${i} de`).toBeTruthy();
          expect(l.en?.trim(), `line ${i} en`).toBeTruthy();
        });
      });
      it("has 3-5 valid questions", () => {
        expect(s.questions.length).toBeGreaterThanOrEqual(3);
        expect(s.questions.length).toBeLessThanOrEqual(5);
        s.questions.forEach((q, i) => {
          expect(q.q?.trim(), `q${i}`).toBeTruthy();
          expect(q.o.length, `q${i} options`).toBeGreaterThanOrEqual(3);
          expect(q.o.length, `q${i} options`).toBeLessThanOrEqual(4);
          expect(Number.isInteger(q.a) && q.a >= 0 && q.a < q.o.length, `q${i} answer`).toBe(true);
          q.o.forEach((o) => expect(o?.trim()).toBeTruthy());
        });
      });
    });
  }
});
