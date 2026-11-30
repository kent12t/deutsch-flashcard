import { describe, it, expect } from "vitest";
import { EPISODES, ITEMS } from ".";
import { CITIES, LEGS, TRAINS, COUNTRIES, START, FINISH } from "./route";
import { UNITS } from "../curriculum";
import { knownCondition } from "../../lib/journey";

const unitIds = new Set(UNITS.map((u) => u.id));
const NODE_KEYS = ["say", "who", "choose", "item", "ask", "effect", "postcard", "go", "if", "recall", "ambience"];

describe("route", () => {
  it("has a start and a finish", () => {
    expect(CITIES[START]).toBeTruthy();
    expect(CITIES[FINISH]).toBeTruthy();
  });
  it("links every city to a real unit, country and level", () => {
    for (const [id, c] of Object.entries(CITIES)) {
      expect(unitIds.has(c.unit), `${id} unit`).toBe(true);
      expect(COUNTRIES[c.country], `${id} country`).toBeTruthy();
      expect(["A1", "A2", "B1"]).toContain(c.level);
    }
  });
  it("only connects real cities with real trains and prices", () => {
    for (const leg of LEGS) {
      expect(CITIES[leg.a], leg.a).toBeTruthy();
      expect(CITIES[leg.b], leg.b).toBeTruthy();
      for (const [t, price] of Object.entries(leg.trains)) {
        expect(TRAINS[t], t).toBeTruthy();
        expect(price).toBeGreaterThan(0);
      }
    }
  });
  it("reaches every city from the start", () => {
    const seen = new Set([START]);
    let grew = true;
    while (grew) {
      grew = false;
      for (const { a, b } of LEGS) {
        if (seen.has(a) !== seen.has(b)) {
          seen.add(a);
          seen.add(b);
          grew = true;
        }
      }
    }
    expect([...seen].sort()).toEqual(Object.keys(CITIES).sort());
  });
});

describe("items", () => {
  for (const [id, it_] of Object.entries(ITEMS)) {
    it(`${id} is well formed`, () => {
      expect(["receipt", "menu", "ticket", "announcement", "newspaper", "lyrics", "letter", "sign"]).toContain(it_.kind);
      expect(it_.title?.trim()).toBeTruthy();
      expect(it_.lines.length).toBeGreaterThan(0);
      it_.lines.forEach((l) => {
        expect(l.de?.trim()).toBeTruthy();
        expect(l.en?.trim()).toBeTruthy();
      });
    });
  }
});

describe("episodes", () => {
  for (const [city, ep] of Object.entries(EPISODES)) {
    describe(city, () => {
      it("belongs to a real city and starts somewhere", () => {
        expect(CITIES[city]).toBeTruthy();
        expect(ep.title?.trim()).toBeTruthy();
        expect(ep.setting?.trim()).toBeTruthy();
        expect(ep.scenes.start?.length).toBeGreaterThan(0);
        if (ep.ambience) expect(["train", "cafe", "station"], "ambience").toContain(ep.ambience);
      });

      const nodes = Object.entries(ep.scenes).flatMap(([scene, list]) => list.map((n, i) => ({ n, at: `${scene}[${i}]` })));

      it("has only known nodes whose references resolve", () => {
        for (const { n, at } of nodes) {
          expect(NODE_KEYS.some((k) => k in n), at).toBe(true);
          if (n.go) expect(ep.scenes[n.go], `${at} go ${n.go}`).toBeTruthy();
          if (n.if) {
            expect(knownCondition(n.if), `${at} unknown condition ${n.if}`).toBe(true);
            expect(n.go, `${at} an if node needs a go`).toBeTruthy();
            if (n.if.startsWith("item:")) expect(ITEMS[n.if.slice(5)], `${at} item ${n.if}`).toBeTruthy();
          }
          if ("ambience" in n) expect([null, "train", "cafe", "station"], `${at} unknown ambience`).toContain(n.ambience);
          if (n.recall) expect(n.recall.n, at).toBeGreaterThan(0);
          if (n.item) expect(ITEMS[n.item], `${at} item ${n.item}`).toBeTruthy();
          if (n.who) {
            expect(n.de?.trim(), at).toBeTruthy();
            expect(n.en?.trim(), at).toBeTruthy();
          }
          if (n.ask) {
            expect(n.ask.o.length, at).toBeGreaterThanOrEqual(2);
            expect(n.ask.a >= 0 && n.ask.a < n.ask.o.length, at).toBe(true);
          }
          if (n.choose) {
            expect(n.choose.length, at).toBeGreaterThan(0);
            expect(n.choose.some((o) => o.ok !== false), `${at} needs a right answer`).toBe(true);
            n.choose.forEach((o) => {
              expect(o.de?.trim() && o.en?.trim(), at).toBeTruthy();
              if (o.ok === false) expect(o.why?.trim(), `${at} wrong option needs why`).toBeTruthy();
              if (o.go) expect(ep.scenes[o.go], `${at} go ${o.go}`).toBeTruthy();
            });
          }
          if (n.postcard) {
            n.postcard.slots.forEach((s, i) => {
              expect(s.o.length, `${at} slot ${i}`).toBeGreaterThan(0);
              if (s.a !== undefined) {
                expect(s.a >= 0 && s.a < s.o.length, `${at} slot ${i}`).toBe(true);
                expect(s.x?.trim(), `${at} slot ${i} needs x`).toBeTruthy();
              }
            });
          }
        }
      });

      it("every path ends in exactly one postcard", () => {
        // Walk every branch; each terminal path must have passed one postcard.
        const ends = [];
        const walk = (scene, seen, cards) => {
          for (const n of ep.scenes[scene]) {
            if (n.postcard) cards++;
            // a conditional jump: walk the branch, and carry on here for when it doesn't hold
            if (n.if) {
              if (!seen.has(n.go)) walk(n.go, new Set([...seen, n.go]), cards);
              continue;
            }
            const jumps = n.choose?.filter((o) => o.go).map((o) => o.go) || [];
            if (jumps.length && jumps.length === n.choose.length) return jumps.forEach((g) => !seen.has(g) && walk(g, new Set([...seen, g]), cards));
            jumps.forEach((g) => !seen.has(g) && walk(g, new Set([...seen, g]), cards));
            if (n.go) return seen.has(n.go) ? undefined : walk(n.go, new Set([...seen, n.go]), cards);
          }
          ends.push(cards);
        };
        walk("start", new Set(["start"]), 0);
        expect(ends.length).toBeGreaterThan(0);
        ends.forEach((c) => expect(c).toBe(1));
      });
    });
  }
});
