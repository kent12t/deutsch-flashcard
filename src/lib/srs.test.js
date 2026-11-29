import { test, afterAll } from "vitest";
import assert from "node:assert/strict";
import { recordWord, migrate, isDue, MASTERED_BOX, strengthOf } from "./store.js";

const DAY = 86400000;
const realNow = Date.now;
let clock = realNow();
Date.now = () => clock; // deterministic time for scheduling tests
const advance = (days) => (clock += days * DAY);

const fresh = () => ({ days: {}, words: {} });
const ivl = (w) => (w.due - w.last) / DAY;

test("first correct answer schedules a multi-day interval", () => {
  const s = fresh();
  assert.equal(recordWord(s, "der|tisch", true), true);
  const w = s.words["der|tisch"];
  assert.equal(w.c, 1);
  assert.ok(ivl(w) >= 1);
  assert.equal(w.st, 2);
  assert.ok(w.b >= 1);
});

test("a correct answer on time increases the interval", () => {
  const s = fresh();
  recordWord(s, "k", true);
  const first = ivl(s.words.k);
  advance(first);
  recordWord(s, "k", true);
  assert.ok(ivl(s.words.k) > first);
});

test("a wrong answer sets a short interval but keeps history", () => {
  const s = fresh();
  recordWord(s, "k", true);
  for (let i = 0; i < 3; i++) {
    advance(ivl(s.words.k));
    recordWord(s, "k", true);
  }
  const before = { ...s.words.k };
  advance(ivl(before));
  recordWord(s, "k", false);
  const w = s.words.k;
  assert.ok(ivl(w) < 1, "comes back within a day");
  assert.ok(isDue(w, clock + DAY));
  assert.equal(w.w, 1);
  assert.equal(w.c, before.c);
  assert.equal(w.l, 1);
  assert.equal(w.first, before.first);
  assert.ok(w.s > 0.5 && w.s < before.s, "stability drops but is not wiped");
});

test("soft recognition cannot push stability past ~4 days", () => {
  const s = fresh();
  for (let i = 0; i < 8; i++) {
    recordWord(s, "k", true, { soft: true });
    advance(ivl(s.words.k));
  }
  assert.ok(s.words.k.s <= 4 + 1e-9);
  assert.ok(s.words.k.b < MASTERED_BOX);
});

test("typo (note) grows slower than good; fast (easy) grows faster", () => {
  const run = (opts) => {
    const s = fresh();
    recordWord(s, "k", true);
    advance(ivl(s.words.k));
    recordWord(s, "k", true, opts);
    return s.words.k.s;
  };
  const hard = run({ note: true }), good = run({}), easy = run({ fast: true });
  assert.ok(hard < good && good < easy);
});

test("stability thresholds map to b, mastered at 14 days", () => {
  assert.equal(strengthOf(0), 0);
  assert.equal(strengthOf(0.4), 0);
  assert.equal(strengthOf(1), 1);
  assert.equal(strengthOf(13.9), 3);
  assert.equal(strengthOf(14), MASTERED_BOX);
  assert.equal(strengthOf(90), 6);
});

test("migration seeds FSRS fields so the Leitner box is preserved and keeps due", () => {
  const due = clock + 5 * DAY;
  const st = migrate({
    version: 2,
    words: {
      a: { b: 0, due: clock, c: 0, w: 1, first: clock, last: clock },
      b: { b: 3, due, c: 4, w: 1, first: clock, last: clock },
      c: { b: 6, due, c: 9, w: 0, first: clock, last: clock },
    },
  });
  assert.equal(st.version, 3);
  assert.equal(st.words.a.st, 0);
  assert.equal(st.words.b.st, 2);
  assert.equal(st.words.b.s, 7);
  assert.equal(st.words.b.d, 5);
  assert.equal(st.words.b.due, due);
  assert.equal(st.words.b.b, 3);
  assert.equal(st.words.c.s, 60);
  assert.equal(st.words.c.b, 6);
  assert.ok(st.words.c.b >= MASTERED_BOX);
  assert.equal(st.words.c.c, 9);
  // idempotent
  assert.deepEqual(migrate(structuredClone(st)), st);
});

test("a migrated record keeps working with recordWord", () => {
  const s = migrate({ version: 2, days: {}, words: { k: { b: 3, due: clock, c: 4, w: 0, first: clock, last: clock - 4 * DAY } } });
  recordWord(s, "k", true);
  assert.ok(s.words.k.s > 4);
});
afterAll(() => { Date.now = realNow; });
