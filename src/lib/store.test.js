import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { touchStreak, liveStreak, questsFor, levelInfo, xpForLevel, today } from "./store";

const at = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0);
const fresh = () => ({ words: {}, days: {}, goal: 50, streak: { count: 0, best: 0, last: null, freezes: 1 } });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(at(2025, 3, 10));
});
afterEach(() => vi.useRealTimers());

describe("streak", () => {
  it("starts a streak on first activity", () => {
    const s = fresh();
    touchStreak(s);
    expect(s.streak).toMatchObject({ count: 1, best: 1, last: "2025-03-10" });
  });
  it("is idempotent within a day", () => {
    const s = fresh();
    touchStreak(s);
    touchStreak(s);
    expect(s.streak.count).toBe(1);
  });
  it("increments on consecutive days", () => {
    const s = fresh();
    touchStreak(s);
    vi.setSystemTime(at(2025, 3, 11));
    touchStreak(s);
    expect(s.streak.count).toBe(2);
    expect(s.streak.freezes).toBe(1);
  });
  it("spends a freeze to survive a one-day gap", () => {
    const s = fresh();
    touchStreak(s);
    vi.setSystemTime(at(2025, 3, 12));
    expect(liveStreak(s)).toBe(1);
    touchStreak(s);
    expect(s.streak.count).toBe(2);
    expect(s.streak.freezes).toBe(0);
  });
  it("breaks without a freeze", () => {
    const s = fresh();
    s.streak.freezes = 0;
    touchStreak(s);
    vi.setSystemTime(at(2025, 3, 12));
    expect(liveStreak(s)).toBe(0);
    touchStreak(s);
    expect(s.streak.count).toBe(1);
  });
  it("breaks on a longer gap even with a freeze", () => {
    const s = fresh();
    touchStreak(s);
    vi.setSystemTime(at(2025, 3, 20));
    expect(liveStreak(s)).toBe(0);
    touchStreak(s);
    expect(s.streak.count).toBe(1);
    expect(s.streak.freezes).toBe(1);
  });
  it("keeps best after a break", () => {
    const s = fresh();
    s.streak = { count: 5, best: 5, last: "2025-03-01", freezes: 0 };
    touchStreak(s);
    expect(s.streak).toMatchObject({ count: 1, best: 5 });
  });
  it("earns a freeze every 7 days, up to 3", () => {
    const s = fresh();
    s.streak = { count: 6, best: 6, last: "2025-03-09", freezes: 1 };
    touchStreak(s);
    expect(s.streak.count).toBe(7);
    expect(s.streak.freezes).toBe(2);

    const t = fresh();
    t.streak = { count: 13, best: 13, last: "2025-03-09", freezes: 3 };
    touchStreak(t);
    expect(t.streak.freezes).toBe(3);
  });
  it("liveStreak is 0 with no history", () => {
    expect(liveStreak(fresh())).toBe(0);
  });
});

describe("questsFor", () => {
  it("is deterministic for a date", () => {
    const s = fresh();
    expect(questsFor(s, "2025-03-10")).toEqual(questsFor(s, "2025-03-10"));
  });
  it("gives 3 distinct quests, starting with the XP goal, for many dates", () => {
    const s = fresh();
    for (let i = 0; i < 400; i++) {
      const q = questsFor(s, today(new Date(2025, 0, 1 + i, 12)));
      expect(q).toHaveLength(3);
      expect(q[0].id).toBe("xp");
      expect(new Set(q.map((x) => x.id)).size).toBe(3);
    }
  });
  it("reports progress, completion and claims", () => {
    const s = fresh();
    s.days["2025-03-10"] = { xp: 60, quests: ["xp"] };
    expect(questsFor(s, "2025-03-10")[0]).toMatchObject({ goal: 50, value: 50, done: true, claimed: true });
  });
});

describe("levelInfo", () => {
  it("handles level boundaries", () => {
    expect(levelInfo(0)).toMatchObject({ level: 1, into: 0, span: 100 });
    expect(levelInfo(99).level).toBe(1);
    expect(levelInfo(100)).toMatchObject({ level: 2, into: 0, span: 200 });
    expect(levelInfo(299).level).toBe(2);
    expect(levelInfo(300).level).toBe(3);
    expect(levelInfo(xpForLevel(10)).level).toBe(10);
  });
  it("reports title and percentage", () => {
    const i = levelInfo(50);
    expect(i.title).toBe("Neuling");
    expect(i.pct).toBe(0.5);
  });
  it("clamps the title for very high levels", () => {
    expect(levelInfo(1e6).title).toBe("Sprachgenie");
  });
});

describe("profile and data safety", () => {
  const mem = () => {
    const m = new Map();
    return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
  };
  const load = async () => {
    vi.resetModules();
    return import("./store");
  };

  it("saves name/avatar and reloads them", async () => {
    vi.stubGlobal("localStorage", mem());
    const a = await load();
    a.setProfile({ name: "Anna", avatar: "data:image/jpeg;base64,xx" });
    const b = await load();
    expect(b.getState().profile).toEqual({ name: "Anna", avatar: "data:image/jpeg;base64,xx" });
  });

  it("keeps an unreadable save instead of overwriting it", async () => {
    const ls = mem();
    ls.setItem("deutsch-flashcard:v2", "{broken");
    vi.stubGlobal("localStorage", ls);
    const a = await load();
    a.setProfile({ name: "X" });
    expect(ls.getItem("deutsch-flashcard:v2:corrupt")).toBe("{broken");
  });

  it("can undo a reset", async () => {
    vi.stubGlobal("localStorage", mem());
    const a = await load();
    a.setState((s) => void (s.xp = 123));
    a.resetAll();
    expect(a.getState().xp).toBe(0);
    expect(a.restoreBackup()).toBe(true);
    expect(a.getState().xp).toBe(123);
  });
});
