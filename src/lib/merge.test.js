import { describe, it, expect } from "vitest";
import { mergeStates } from "./merge";

const NOW = "2025-03-10";
const day = (o = {}) => ({ xp: 0, correct: 0, answered: 0, newWords: 0, reviews: 0, grammar: 0, games: 0, perfect: 0, maxCombo: 0, quests: [], ...o });
const base = (o = {}) => ({
  version: 2,
  createdAt: 1,
  xp: 0,
  goal: 50,
  streak: { count: 0, best: 0, last: null, freezes: 1 },
  days: {},
  words: {},
  grammar: {},
  games: { blitz: 0, match: 0, gym: 0 },
  achievements: {},
  custom: [],
  stats: { sessions: 0, perfect: 0, maxCombo: 0, answered: 0, correct: 0 },
  settings: { sound: true, theme: "system" },
  ...o,
});
const merge = (a, b) => mergeStates(a, b, { today: NOW });

describe("words", () => {
  it("keeps the record with the larger last, but c/w are the max of both", () => {
    const local = base({ words: { "der|tisch": { b: 2, due: 5, c: 4, w: 1, first: 10, last: 100 } } });
    const remote = base({ words: { "der|tisch": { b: 4, due: 9, c: 3, w: 2, first: 5, last: 200 } } });
    const w = merge(local, remote).words["der|tisch"];
    expect(w).toMatchObject({ b: 4, due: 9, c: 4, w: 2, last: 200, first: 5 });
  });

  it("keeps reps/lapses from the winner", () => {
    const local = base({ words: { "|gehen": { b: 3, c: 9, w: 0, last: 300, reps: 5, lapses: 0 } } });
    const remote = base({ words: { "|gehen": { b: 1, c: 2, w: 4, last: 100, reps: 9, lapses: 3 } } });
    const w = merge(local, remote).words["|gehen"];
    expect(w).toMatchObject({ reps: 5, lapses: 0, b: 3, c: 9, w: 4 });
    const flipped = merge(remote, local).words["|gehen"];
    expect(flipped).toMatchObject({ reps: 5, lapses: 0, b: 3, c: 9, w: 4 });
  });

  it("unions words that exist on only one device", () => {
    const m = merge(base({ words: { "die|katze": { b: 1, c: 1, w: 0, last: 1 } } }), base({ words: { "das|haus": { b: 2, c: 2, w: 0, last: 2 } } }));
    expect(Object.keys(m.words).sort()).toEqual(["das|haus", "die|katze"]);
  });

  it("ties go to local", () => {
    const m = merge(base({ words: { "|a": { b: 1, c: 1, w: 0, last: 5 } } }), base({ words: { "|a": { b: 6, c: 1, w: 0, last: 5 } } }));
    expect(m.words["|a"].b).toBe(1);
  });
});

describe("days and xp", () => {
  it("takes the max of each numeric field and unions quests", () => {
    const local = base({ days: { [NOW]: day({ xp: 30, correct: 10, maxCombo: 4, quests: ["xp"] }) } });
    const remote = base({ days: { [NOW]: day({ xp: 20, correct: 15, maxCombo: 7, quests: ["review", "xp"] }) } });
    const d = merge(local, remote).days[NOW];
    expect(d).toMatchObject({ xp: 30, correct: 15, maxCombo: 7 });
    expect(d.quests.sort()).toEqual(["review", "xp"]);
  });

  it("xp is at least the sum of merged day xp", () => {
    const local = base({ xp: 40, days: { "2025-03-08": day({ xp: 40 }) } });
    const remote = base({ xp: 60, days: { "2025-03-09": day({ xp: 60 }) } });
    expect(merge(local, remote).xp).toBe(100);
  });

  it("xp keeps a larger stored total when day history is pruned", () => {
    expect(merge(base({ xp: 900 }), base({ xp: 100, days: { [NOW]: day({ xp: 100 }) } })).xp).toBe(900);
  });
});

describe("streak", () => {
  it("recomputes across a merge: two devices each covered part of the run", () => {
    const local = base({
      streak: { count: 2, best: 2, last: "2025-03-08", freezes: 1 },
      days: { "2025-03-07": day({ xp: 5 }), "2025-03-08": day({ xp: 5 }) },
    });
    const remote = base({
      streak: { count: 2, best: 2, last: "2025-03-10", freezes: 2 },
      days: { "2025-03-09": day({ xp: 5 }), "2025-03-10": day({ xp: 5 }) },
    });
    const s = merge(local, remote).streak;
    expect(s).toMatchObject({ count: 4, best: 4, last: "2025-03-10", freezes: 2 });
  });

  it("counts a streak ending yesterday as alive", () => {
    const l = base({ days: { "2025-03-08": day({ xp: 1 }), "2025-03-09": day({ xp: 1 }) } });
    expect(merge(l, base()).streak.count).toBe(2);
  });

  it("resets count when the last day is too old, but keeps best", () => {
    const l = base({
      streak: { count: 3, best: 3, last: "2025-02-03", freezes: 0 },
      days: { "2025-02-01": day({ xp: 1 }), "2025-02-02": day({ xp: 1 }), "2025-02-03": day({ xp: 1 }) },
    });
    const s = merge(l, base()).streak;
    expect(s.count).toBe(0);
    expect(s.best).toBe(3);
  });

  it("a gap in days splits the run", () => {
    const l = base({ days: { "2025-03-05": day({ xp: 1 }), "2025-03-06": day({ xp: 1 }), "2025-03-09": day({ xp: 1 }), "2025-03-10": day({ xp: 1 }) } });
    expect(merge(l, base()).streak).toMatchObject({ count: 2, best: 2 });
  });

  it("keeps a stored best that is higher than anything in days", () => {
    expect(merge(base({ streak: { count: 0, best: 30, last: null, freezes: 0 } }), base()).streak.best).toBe(30);
  });

  it("handles month and year boundaries", () => {
    const l = base({ days: { "2024-12-31": day({ xp: 1 }), "2025-01-01": day({ xp: 1 }) } });
    expect(merge(l, base()).streak.best).toBe(2);
  });
});

describe("grammar, games, achievements, stats", () => {
  it("grammar: best max, done either, attempts max", () => {
    const m = merge(
      base({ grammar: { g1: { best: 60, done: false, attempts: 3 }, g2: { best: 100, done: true, attempts: 1 } } }),
      base({ grammar: { g1: { best: 90, done: true, attempts: 2 } } }),
    );
    expect(m.grammar.g1).toEqual({ best: 90, done: true, attempts: 3 });
    expect(m.grammar.g2.done).toBe(true);
  });

  it("games: max per game", () => {
    const m = merge(base({ games: { blitz: 10, match: 500, gym: 0 } }), base({ games: { blitz: 25, match: 100, gym: 3 } }));
    expect(m.games).toEqual({ blitz: 25, match: 500, gym: 3 });
  });

  it("achievements: union with earliest timestamp", () => {
    const m = merge(base({ achievements: { first: 200, w25: 500 } }), base({ achievements: { first: 100, s3: 300 } }));
    expect(m.achievements).toEqual({ first: 100, w25: 500, s3: 300 });
  });

  it("stats: max per field", () => {
    const m = merge(base({ stats: { sessions: 5, perfect: 0, maxCombo: 9, answered: 100, correct: 80 } }), base({ stats: { sessions: 3, perfect: 2, maxCombo: 12, answered: 150, correct: 90 } }));
    expect(m.stats).toEqual({ sessions: 5, perfect: 2, maxCombo: 12, answered: 150, correct: 90 });
  });
});

describe("custom words and settings", () => {
  it("custom: union by wordKey", () => {
    const m = merge(
      base({ custom: [{ art: "der", de: "Apfel", en: "apple" }] }),
      base({ custom: [{ art: "der", de: "Apfel", en: "apple!" }, { art: "", de: "laufen", en: "run" }] }),
    );
    expect(m.custom.map((c) => c.de)).toEqual(["Apfel", "laufen"]);
    expect(m.custom[0].en).toBe("apple");
  });

  it("newer settingsUpdatedAt wins", () => {
    const local = base({ settings: { sound: true, theme: "light" }, settingsUpdatedAt: 100, goal: 50 });
    const remote = base({ settings: { sound: false, theme: "dark" }, settingsUpdatedAt: 200, goal: 100 });
    const m = merge(local, remote);
    expect(m.settings).toEqual({ sound: false, theme: "dark" });
    expect(m.goal).toBe(100);
    expect(m.settingsUpdatedAt).toBe(200);
    expect(merge(remote, local).settings.theme).toBe("dark");
  });

  it("local wins when a timestamp is missing", () => {
    const local = base({ settings: { sound: true, theme: "light" } });
    const remote = base({ settings: { sound: false, theme: "dark" }, settingsUpdatedAt: 200 });
    expect(merge(local, remote).settings.theme).toBe("light");
  });
});

describe("general", () => {
  it("keeps unknown fields from local", () => {
    const m = merge(base({ future: { a: 1 } }), base({ future: { a: 2 }, other: 7 }));
    expect(m.future).toEqual({ a: 1 });
    expect(m.other).toBe(7);
  });

  it("offline edits on two devices converge to one state", () => {
    const start = base({
      xp: 20,
      days: { "2025-03-08": day({ xp: 20, correct: 5 }) },
      words: { "der|tisch": { b: 1, c: 1, w: 0, last: 10 } },
      streak: { count: 1, best: 1, last: "2025-03-08", freezes: 1 },
    });
    const phone = structuredClone(start);
    phone.xp += 15;
    phone.days["2025-03-09"] = day({ xp: 15, correct: 4 });
    phone.words["der|tisch"] = { b: 3, c: 2, w: 0, last: 50 };
    phone.words["das|buch"] = { b: 1, c: 1, w: 0, last: 51 };
    phone.streak = { count: 2, best: 2, last: "2025-03-09", freezes: 1 };

    const laptop = structuredClone(start);
    laptop.xp += 25;
    laptop.days["2025-03-10"] = day({ xp: 25, correct: 9 });
    laptop.words["der|tisch"] = { b: 0, c: 1, w: 1, last: 60 };
    laptop.words["die|tür"] = { b: 1, c: 1, w: 0, last: 61 };
    laptop.streak = { count: 2, best: 2, last: "2025-03-10", freezes: 1 };

    const a = merge(phone, laptop);
    const b = merge(laptop, phone);
    expect(a.xp).toBe(60);
    expect(a.streak).toMatchObject({ count: 3, best: 3, last: "2025-03-10" });
    expect(a.words["der|tisch"]).toMatchObject({ b: 0, c: 2, w: 1, last: 60 }); // laptop reviewed it last
    expect(Object.keys(a.words).sort()).toEqual(["das|buch", "der|tisch", "die|tür"]);
    expect(b.xp).toBe(a.xp);
    expect(b.streak).toEqual(a.streak);
    expect(b.words).toEqual(a.words);
    expect(b.days).toEqual(a.days);
  });

  it("is idempotent and does not mutate its inputs", () => {
    const x = base({ xp: 10, days: { [NOW]: day({ xp: 10 }) }, words: { "|a": { b: 1, c: 1, w: 0, last: 1 } } });
    const y = base({ xp: 5, words: { "|a": { b: 2, c: 3, w: 0, last: 2 } } });
    const xs = JSON.stringify(x), ys = JSON.stringify(y);
    const m = merge(x, y);
    expect(JSON.stringify(x)).toBe(xs);
    expect(JSON.stringify(y)).toBe(ys);
    expect(merge(m, m)).toEqual(m);
  });

  it("returns the other side when one is missing", () => {
    const x = base({ xp: 3 });
    expect(merge(x, null)).toBe(x);
    expect(merge(null, x)).toBe(x);
  });
});

describe("profile merge", () => {
  it("takes the newer profile and falls back to local on ties", () => {
    const l = { profile: { name: "A", avatar: null }, profileUpdatedAt: 1 };
    const r = { profile: { name: "B", avatar: "img" }, profileUpdatedAt: 2 };
    expect(mergeStates(l, r).profile).toEqual({ name: "B", avatar: "img" });
    expect(mergeStates({ ...l, profileUpdatedAt: 2 }, r).profile).toEqual({ name: "A", avatar: null });
  });
});

describe("finished journeys", () => {
  it("unions the log by start time, oldest first, without duplicates", () => {
    const a = { startedAt: 100, stamps: [] };
    const b = { startedAt: 200, stamps: [] };
    const out = merge(base({ journeyLog: [b] }), base({ journeyLog: [a, b] }));
    expect(out.journeyLog.map((e) => e.startedAt)).toEqual([100, 200]);
  });
  it("copes with a side that has no log", () => {
    expect(merge(base(), base({ journeyLog: [{ startedAt: 5 }] })).journeyLog).toEqual([{ startedAt: 5 }]);
  });
});

describe("weekly timetable", () => {
  it("unions paid weeks and keeps the earlier claim", () => {
    const local = base({ weeks: { "2025-03-03": { at: 200 } }, fundCredit: 0 });
    const remote = base({ weeks: { "2025-03-03": { at: 100 }, "2025-03-10": { at: 300 } }, fundCredit: 25 });
    const m = mergeStates(local, remote, { today: NOW });
    expect(m.weeks).toEqual({ "2025-03-03": { at: 100 }, "2025-03-10": { at: 300 } });
    expect(m.fundCredit).toBe(25);
  });
  it("merges the new day counters by max", () => {
    const local = base({ days: { [NOW]: day({ postcards: 1, rides: 0 }) } });
    const remote = base({ days: { [NOW]: day({ postcards: 0, rides: 2, rereads: 1, shifts: 1 }) } });
    expect(mergeStates(local, remote, { today: NOW }).days[NOW]).toMatchObject({ postcards: 1, rides: 2, rereads: 1, shifts: 1 });
  });
});
