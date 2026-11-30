// Pure merge of two progress states (local + remote) for cloud sync.
// No I/O, no store imports: safe to unit-test and to run anywhere.
import { wordKey } from "./words";

const DAY = 86400000;
/** How many wrong answers the mistake diary keeps. store.js uses the same cap. */
export const MISTAKE_CAP = 300;
const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const obj = (v) => (v && typeof v === "object" ? v : {});

const localToday = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const dayNum = (date) => Math.round(Date.parse(`${date}T00:00:00Z`) / DAY);

function mergeWord(a, b) {
  if (!a) return b;
  if (!b) return a;
  const winner = num(b.last) > num(a.last) ? b : a; // ties: local
  const out = { ...winner, c: Math.max(num(a.c), num(b.c)), w: Math.max(num(a.w), num(b.w)) };
  if (a.first != null && b.first != null) out.first = Math.min(a.first, b.first);
  return out; // reps/lapses (if present) stay with the winner
}

function mergeDay(a, b) {
  if (!a) return b;
  if (!b) return a;
  const out = { ...b, ...a };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (typeof a[k] === "number" || typeof b[k] === "number") out[k] = Math.max(num(a[k]), num(b[k]));
  }
  out.quests = [...new Set([...(a.quests || []), ...(b.quests || [])])];
  return out;
}

/** Longest run of consecutive dates, and the run that ends today/yesterday (else 0). */
function streakFromDays(dates, now) {
  const nums = [...new Set(dates)].map(dayNum).filter(Number.isFinite).sort((x, y) => x - y);
  let best = 0, run = 0, prev = null;
  for (const n of nums) {
    run = prev !== null && n - prev === 1 ? run + 1 : 1;
    if (run > best) best = run;
    prev = n;
  }
  const current = nums.length && dayNum(now) - prev <= 1 ? run : 0;
  return { current, best };
}

function mergeStreak(local, remote, days, now) {
  const a = obj(local.streak), b = obj(remote.streak);
  const dates = Object.keys(days).sort();
  const { current, best } = streakFromDays(dates, now);
  const last = [a.last, b.last, dates[dates.length - 1]].filter(Boolean).sort().pop() || null;
  const freezes = Math.max(num(a.freezes), num(b.freezes));
  // A freeze can bridge a gap the day keys don't show, so trust a side's own count when it ends on the merged last day.
  let count = current;
  if (last && last === a.last) count = Math.max(count, num(a.count));
  if (last && last === b.last) count = Math.max(count, num(b.count));
  const gap = last ? dayNum(now) - dayNum(last) : Infinity;
  if (gap > 2 || (gap === 2 && freezes === 0)) count = 0;
  return { ...b, ...a, count, best: Math.max(best, num(a.best), num(b.best), count), last, freezes };
}

function maxFields(a, b) {
  const out = { ...b, ...a };
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) out[k] = Math.max(num(a[k]), num(b[k]));
  return out;
}

/**
 * Merge two states. Ties on conflicting records go to `local`.
 * @param {object} local
 * @param {object} remote
 * @param {{ today?: string }} [opts] today override (YYYY-MM-DD), for tests
 */
export function mergeStates(local, remote, { today: now = localToday() } = {}) {
  if (!remote) return local;
  if (!local) return remote;

  const words = {};
  const lw = obj(local.words), rw = obj(remote.words);
  for (const k of new Set([...Object.keys(lw), ...Object.keys(rw)])) words[k] = mergeWord(lw[k], rw[k]);

  const days = {};
  const ld = obj(local.days), rd = obj(remote.days);
  for (const k of new Set([...Object.keys(ld), ...Object.keys(rd)])) days[k] = mergeDay(ld[k], rd[k]);

  const xp = Math.max(num(local.xp), num(remote.xp), Object.values(days).reduce((n, d) => n + num(d.xp), 0));

  const grammar = {};
  const lg = obj(local.grammar), rg = obj(remote.grammar);
  for (const k of new Set([...Object.keys(lg), ...Object.keys(rg)])) {
    const a = lg[k], b = rg[k];
    grammar[k] = !a ? b : !b ? a : { ...b, ...a, best: Math.max(num(a.best), num(b.best)), done: !!(a.done || b.done), attempts: Math.max(num(a.attempts), num(b.attempts)) };
  }

  const achievements = { ...obj(remote.achievements) };
  for (const [k, t] of Object.entries(obj(local.achievements))) achievements[k] = k in achievements ? Math.min(t, achievements[k]) : t;

  const custom = [...(local.custom || [])];
  const seen = new Set(custom.map(wordKey));
  for (const c of remote.custom || []) {
    if (seen.has(wordKey(c))) continue;
    seen.add(wordKey(c));
    custom.push(c);
  }

  // The journey is one story: the side touched most recently wins whole (ties: local).
  const lj = local.journey, rj = remote.journey;
  const journey = !lj ? rj ?? null : !rj ? lj : num(rj.updatedAt) > num(lj.updatedAt) ? rj : lj;

  // Finished journeys: union by start time, oldest first.
  const journeyLog = [];
  const jseen = new Set();
  for (const e of [...(local.journeyLog || []), ...(remote.journeyLog || [])].sort((x, y) => num(x.startedAt) - num(y.startedAt))) {
    if (jseen.has(e.startedAt)) continue;
    jseen.add(e.startedAt);
    journeyLog.push(e);
  }

  // Weekly timetables paid out: union by week, the earlier claim wins.
  const weeks = { ...obj(remote.weeks) };
  for (const [k, w] of Object.entries(obj(local.weeks))) weeks[k] = k in weeks && num(weeks[k].at) < num(w.at) ? weeks[k] : w;

  // Mistake log: union by time and word, newest first, same cap as the store.
  const mistakes = [];
  const mseen = new Set();
  for (const m of [...(local.mistakes || []), ...(remote.mistakes || [])].sort((x, y) => num(y.t) - num(x.t))) {
    const k = `${m.t}|${m.key ?? m.text}`;
    if (mseen.has(k)) continue;
    mseen.add(k);
    mistakes.push(m);
  }

  // Newer settingsUpdatedAt wins; local wins when either side lacks it.
  const lt = local.settingsUpdatedAt, rt = remote.settingsUpdatedAt;
  const remoteSettings = lt != null && rt != null && rt > lt;
  // Newer profileUpdatedAt wins; ties and missing stamps go to local.
  const remoteProfile = num(remote.profileUpdatedAt) > num(local.profileUpdatedAt);
  const out = {
    ...remote,
    ...local,
    profile: (remoteProfile ? remote.profile : local.profile) ?? remote.profile ?? local.profile,
    profileUpdatedAt: Math.max(num(local.profileUpdatedAt), num(remote.profileUpdatedAt)),
    xp,
    streak: mergeStreak(local, remote, days, now),
    days,
    words,
    grammar,
    games: maxFields(obj(local.games), obj(remote.games)),
    achievements,
    custom,
    stats: maxFields(obj(local.stats), obj(remote.stats)),
    journey,
    journeyLog,
    weeks,
    fundCredit: Math.max(num(local.fundCredit), num(remote.fundCredit)),
    mistakes: mistakes.slice(0, MISTAKE_CAP),
    settings: remoteSettings ? { ...local.settings, ...remote.settings } : { ...remote.settings, ...local.settings },
  };
  if (remoteSettings) {
    // the daily goal is a user setting too: it follows the settings winner
    out.goal = remote.goal ?? local.goal;
    out.settingsUpdatedAt = rt;
  }
  return out;
}
