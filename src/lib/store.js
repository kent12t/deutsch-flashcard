import { useSyncExternalStore } from "react";
import { newJourney, archiveJourney } from "./journey";

const KEY = "deutsch-flashcard:v2";
const DAY = 86400000;

export const today = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / DAY);

const initial = () => ({
  version: 3,
  createdAt: Date.now(),
  xp: 0,
  goal: 50,
  onboarded: false,
  startLevel: "A1",
  streak: { count: 0, best: 0, last: null, freezes: 1 },
  days: {}, // date → { xp, correct, answered, newWords, reviews, grammar, games, perfect, maxCombo, quests: [] }
  words: {}, // key → FSRS card + counts, see recordWord
  grammar: {}, // id → { best, done, attempts }
  stories: {}, // unitId → { done, best } (best = most questions answered correctly)
  games: { blitz: 0, match: 0, gym: 0 },
  achievements: {},
  custom: [],
  profile: { name: "", avatar: null }, // avatar: small JPEG data URL
  profileUpdatedAt: 0,
  journey: null, // Die Reise, see lib/journey.js and docs/journey.md
  journeyLog: [], // finished journeys, kept as a record when a new one starts
  weeks: {}, // Monday date → { at } for each Wochenfahrplan paid out, see claimWeek
  fundCredit: 0, // weekly bonus earned before a journey existed; added to the fund when one starts
  mistakes: [], // mistake diary entries, newest first, see lib/mistakes.js
  stats: { sessions: 0, perfect: 0, maxCombo: 0, answered: 0, correct: 0 },
  settings: { sound: true, ambience: false, autoSpeak: true, theme: "system", rate: 0.9, strictPlural: false, speaking: true, uiLang: "auto" },
});

const BACKUP_KEY = `${KEY}:backup`; // copy taken just before reset / import
const CORRUPT_KEY = `${KEY}:corrupt`; // unreadable save, kept instead of being overwritten

function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) return migrate({ ...initial(), ...JSON.parse(raw) });
  } catch {
    // Unparseable save: keep the raw text so the next persist() cannot destroy it.
    try {
      if (raw) localStorage.setItem(CORRUPT_KEY, raw);
    } catch {
      /* storage unavailable */
    }
  }
  return initial();
}

const listeners = new Set();
const events = []; // UI events: level-ups, achievements, quests
const eventListeners = new Set();

let warnedSave = false;
function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    warnedSave = false;
  } catch {
    if (!warnedSave) {
      warnedSave = true;
      emit({ type: "toast", icon: "⚠️", text: "Couldn't save progress on this device. Export a backup from Profile." });
    }
  }
}

/** Keep a copy of the current save so a reset or import can be undone. */
function snapshot() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) localStorage.setItem(BACKUP_KEY, raw);
  } catch {
    /* ignore */
  }
}

export function hasBackup() {
  try {
    return !!localStorage.getItem(BACKUP_KEY);
  } catch {
    return false;
  }
}

/** Put back the save taken before the last reset/import. Returns false if there is none. */
export function restoreBackup() {
  try {
    const raw = localStorage.getItem(BACKUP_KEY);
    if (!raw) return false;
    snapshot(); // so the restore itself can be undone
    const keep = raw;
    state = migrate({ ...initial(), ...JSON.parse(keep) });
    persist();
    listeners.forEach((l) => l());
    return true;
  } catch {
    return false;
  }
}

/** Ask the browser not to evict our storage under pressure (best effort). */
export function requestPersistence() {
  try {
    navigator.storage?.persist?.();
  } catch {
    /* ignore */
  }
}

export function setProfile(patch) {
  setState((s) => {
    s.profile = { ...initial().profile, ...s.profile, ...patch };
    s.profileUpdatedAt = Date.now();
  });
}

export function getState() {
  return state;
}

export function setState(fn) {
  const draft = structuredClone(state);
  fn(draft);
  const before = state;
  state = draft;
  postProcess(before, state);
  persist();
  listeners.forEach((l) => l());
}

/** Replace the whole state (cloud sync). Skips level-up/achievement events. */
export function replaceState(next) {
  state = { ...initial(), ...next };
  persist();
  listeners.forEach((l) => l());
}

/** Subscribe to state changes outside React. Returns an unsubscribe function. */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useStore(selector = (s) => s) {
  return selector(useSyncExternalStore((cb) => (listeners.add(cb), () => listeners.delete(cb)), () => state));
}

export function onEvent(fn) {
  eventListeners.add(fn);
  while (events.length) fn(events.shift());
  return () => eventListeners.delete(fn);
}
/** Show a toast from anywhere. */
export const toast = (icon, text) => emit({ type: "toast", icon, text });
function emit(e) {
  if (eventListeners.size) eventListeners.forEach((l) => l(e));
  else events.push(e);
}

// ── Levels ──────────────────────────────────────────────────────────────
export const LEVEL_TITLES = ["Neuling", "Anfänger", "Lehrling", "Entdecker", "Plauderer", "Sprecher", "Kenner", "Profi", "Meister", "Dichter", "Goethe-Fan", "Sprachgenie"];
export const xpForLevel = (l) => 50 * l * (l - 1); // L1:0, L2:100, L3:300, L4:600…
export function levelInfo(xp) {
  let l = 1;
  while (xp >= xpForLevel(l + 1)) l++;
  const base = xpForLevel(l), next = xpForLevel(l + 1);
  return { level: l, title: LEVEL_TITLES[Math.min(l - 1, LEVEL_TITLES.length - 1)], into: xp - base, span: next - base, pct: (xp - base) / (next - base) };
}

// ── Day bookkeeping & streak ────────────────────────────────────────────
export function dayOf(s, d = today()) {
  if (!s.days[d]) s.days[d] = { xp: 0, correct: 0, answered: 0, newWords: 0, reviews: 0, grammar: 0, stories: 0, games: 0, perfect: 0, maxCombo: 0, postcards: 0, rides: 0, rereads: 0, shifts: 0, quests: [] };
  return s.days[d];
}

export function touchStreak(s) {
  const t = today();
  const st = s.streak;
  if (st.last === t) return;
  const gap = st.last ? daysBetween(st.last, t) : null;
  if (gap === 1) st.count += 1;
  else if (gap === 2 && st.freezes > 0) {
    st.freezes -= 1;
    st.count += 1;
    emit({ type: "toast", icon: "🧊", text: "Streak freeze used — your streak survived!" });
  } else st.count = 1;
  st.last = t;
  if (st.count > st.best) st.best = st.count;
  if (st.count > 0 && st.count % 7 === 0 && st.freezes < 3) {
    st.freezes += 1;
    emit({ type: "toast", icon: "🧊", text: `${st.count}-day streak! You earned a streak freeze.` });
  }
}

/** Streak as currently displayed (0 if broken). */
export function liveStreak(s) {
  if (!s.streak.last) return 0;
  const gap = daysBetween(s.streak.last, today());
  if (gap <= 1) return s.streak.count;
  if (gap === 2 && s.streak.freezes > 0) return s.streak.count;
  return 0;
}

export function addXP(s, n) {
  if (n <= 0) return;
  touchStreak(s);
  s.xp += n;
  dayOf(s).xp += n;
}

// ── Spaced repetition (FSRS-5) ──────────────────────────────────────────
// Per-word card fields on s.words[key]:
//   s stability (days), d difficulty 1-10, n reps, l lapses, st state (0 New, 1 Learning, 2 Review, 3 Relearning),
//   due, last (ms), c/w correct/wrong counts, first, and a derived b (0-6) from stability for the UI.
const W = [0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315, 2.9898, 0.51655, 0.6621];
const DECAY = -0.5;
const FACTOR = 19 / 81; // retention is 0.9 at t = S
const AGAIN_DELAY = 10 * 60000; // a miss comes back in 10 minutes
const SOFT_MAX_S = 4; // recognition alone can't push stability past ~4 days
const STRENGTH_STEPS = [0, 1, 3, 7, 14, 30, 60]; // stability (days) → b
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const initD = (g) => W[4] - Math.exp(W[5] * (g - 1)) + 1;
const retrievability = (t, S) => Math.pow(1 + (FACTOR * t) / S, DECAY);

export const strengthOf = (S) => {
  let b = 0;
  STRENGTH_STEPS.forEach((m, i) => {
    if (S >= m && S > 0) b = i;
  });
  return b;
};
export const MASTERED_BOX = 4; // stability >= 14 days

// Seed migrated Leitner records at the stability that maps back to the same box, so nobody loses mastery.

/** Upgrade a pre-FSRS record (Leitner box `b`) in place. */
function migrateWord(w) {
  if (w.s !== undefined) return w;
  const b = w.b || 0;
  w.s = STRENGTH_STEPS[b] || 0;
  w.d = 5;
  w.n = (w.c || 0) + (w.w || 0);
  w.l = w.w || 0;
  w.st = b === 0 ? 0 : 2;
  w.due = w.due ?? Date.now();
  w.b = strengthOf(w.s);
  return w;
}

export function migrate(st) {
  if ((st.version || 2) < 3) {
    Object.values(st.words || {}).forEach(migrateWord);
    st.version = 3;
  }
  return st;
}

/** g: 1 Again, 2 Hard, 3 Good, 4 Easy. Updates stability and difficulty. */
function schedule(w, g, now) {
  if (w.st === 0 || !w.s) {
    w.s = W[g - 1];
    w.d = clamp(initD(g), 1, 10);
  } else {
    const t = Math.max(0, (now - w.last) / DAY);
    const r = retrievability(t, w.s);
    const d1 = w.d - W[6] * (g - 3);
    w.d = clamp(W[7] * initD(4) + (1 - W[7]) * d1, 1, 10);
    if (g === 1) {
      w.s = Math.min(w.s, W[11] * Math.pow(w.d, -W[12]) * (Math.pow(w.s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14]));
    } else if (t < 1) {
      w.s *= Math.exp(W[17] * (g - 3 + W[18])); // same-day review
    } else {
      const grow = Math.exp(W[8]) * (11 - w.d) * Math.pow(w.s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1);
      w.s *= 1 + grow * (g === 2 ? W[15] : 1) * (g === 4 ? W[16] : 1);
    }
  }
  w.s = Math.max(0.01, w.s);
}

export function recordWord(s, key, correct, { soft = false, note = false, fast = false } = {}) {
  const now = Date.now();
  let w = s.words[key];
  const isNew = !w;
  if (!w) w = s.words[key] = { b: 0, s: 0, d: 5, n: 0, l: 0, st: 0, due: now, c: 0, w: 0, first: now, last: now };
  migrateWord(w);
  const g = !correct ? 1 : note ? 2 : soft ? 3 : fast ? 4 : 3;
  const prevS = w.s;
  const wasNew = w.st === 0;
  schedule(w, g, now);
  w.n++;
  if (correct) {
    w.c++;
    if (soft) w.s = Math.min(w.s, Math.max(prevS, SOFT_MAX_S));
    w.st = 2;
    w.due = now + Math.max(1, Math.round(w.s)) * DAY;
  } else {
    w.w++;
    if (!wasNew) w.l++;
    w.st = wasNew ? 1 : 3;
    w.due = now + AGAIN_DELAY;
  }
  w.b = strengthOf(w.s);
  w.last = now;
  if (isNew) dayOf(s).newWords++;
  return isNew;
}

let state = load(); // after the FSRS constants: load() migrates old saves

export const isDue = (w, now = Date.now()) => w && w.due <= now;

// ── Daily quests (Telegramme) ───────────────────────────────────────────
// `from` signs the telegram; `journey` tasks only enter the pool once a journey has started.
const QUEST_POOL = [
  { id: "xp", icon: "⚡", from: "Frieda", text: (g) => `Earn ${g} XP`, goal: (s) => s.goal, val: (d) => d.xp },
  { id: "correct", icon: "✅", from: "Otto", text: () => "Get 25 answers right", goal: () => 25, val: (d) => d.correct },
  { id: "combo", icon: "🔥", from: "Liesl", text: () => "Hit a 10× combo", goal: () => 10, val: (d) => d.maxCombo },
  { id: "new", icon: "🌱", from: "Gerda", text: () => "Learn 6 new words", goal: () => 6, val: (d) => d.newWords },
  { id: "review", icon: "🔁", from: "Heinz", text: () => "Review 15 words", goal: () => 15, val: (d) => d.reviews },
  { id: "grammar", icon: "📐", from: "Ilse", text: () => "Finish a grammar exercise", goal: () => 1, val: (d) => d.grammar },
  { id: "games", icon: "🎮", from: "Kurt", text: () => "Play 2 arcade games", goal: () => 2, val: (d) => d.games },
  { id: "perfect", icon: "💎", from: "Edith", text: () => "Finish a session with no mistakes", goal: () => 1, val: (d) => d.perfect },
  { id: "postcard", journey: true, icon: "📮", from: "Hedda", text: () => "Write a postcard", goal: () => 1, val: (d) => d.postcards },
  { id: "ride", journey: true, icon: "🚆", from: "Walter", text: () => "Take a train", goal: () => 1, val: (d) => d.rides },
  { id: "reread", journey: true, icon: "🧳", from: "Hedda", text: () => "Read something in your suitcase again", goal: () => 1, val: (d) => d.rereads },
  { id: "shift", journey: true, icon: "🧾", from: "Anni", text: () => "Finish a work shift", goal: () => 1, val: (d) => d.shifts },
];

/** Today's three telegrams: the XP goal plus two picked from the date. Journey tasks need a journey. */
export function questsFor(s, date = today()) {
  // deterministic pick from the date: always include XP goal + 2 others
  let h = 0;
  for (const c of date) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const rest = QUEST_POOL.slice(1).filter((q) => !q.journey || s.journey);
  const a = rest[h % rest.length];
  const b = rest[(h >>> 3) % rest.length] === a ? rest[(h % rest.length + 3) % rest.length] : rest[(h >>> 3) % rest.length];
  const d = s.days[date] || { xp: 0 };
  return [QUEST_POOL[0], a, b].map((q) => {
    const goal = q.goal(s);
    const v = q.val(d) || 0;
    return { id: q.id, icon: q.icon, from: q.from, text: q.text(goal), goal, value: Math.min(v, goal), done: v >= goal, claimed: (d.quests || []).includes(q.id) };
  });
}

// ── Weekly timetable (Wochenfahrplan) ───────────────────────────────────
/** Days in a week with the daily goal met that pay out the week. */
export const WEEK_TARGET = 5;
/** Travel-fund bonus for a finished week, in €. */
export const WEEK_BONUS = 25;

/** The Monday (YYYY-MM-DD) of the week containing `date`. Weeks run Monday to Sunday in local time. */
export function weekStart(date = today()) {
  const dt = new Date(`${date}T00:00:00Z`);
  dt.setUTCDate(dt.getUTCDate() - ((dt.getUTCDay() + 6) % 7));
  return dt.toISOString().slice(0, 10);
}

/** This week's progress: days with the goal met so far, and whether the bonus was already paid. */
export function weekFor(s, date = today()) {
  const start = weekStart(date);
  const dt = new Date(`${start}T00:00:00Z`);
  let value = 0;
  for (let i = 0; i < 7; i++) {
    const day = s.days[dt.toISOString().slice(0, 10)];
    if (day && s.goal && day.xp >= s.goal) value++;
    dt.setUTCDate(dt.getUTCDate() + 1);
  }
  const claimed = !!(s.weeks && s.weeks[start]);
  return { start, goal: WEEK_TARGET, value: Math.min(value, WEEK_TARGET), done: value >= WEEK_TARGET, claimed, bonus: WEEK_BONUS };
}

/** Pay out the week once: a rare stamp on the passport's back page and a travel-fund bonus. */
export function claimWeek() {
  setState((s) => {
    const w = weekFor(s);
    if (!w.done || w.claimed) return;
    if (!s.weeks) s.weeks = {};
    s.weeks[w.start] = { at: Date.now() };
    if (s.journey) {
      s.journey.money += WEEK_BONUS;
      s.journey.updatedAt = Date.now();
    } else s.fundCredit = (s.fundCredit || 0) + WEEK_BONUS;
  });
}

// ── Achievements ────────────────────────────────────────────────────────
const learnedCount = (s) => Object.values(s.words).filter((w) => w.c > 0).length;
const masteredCount = (s) => Object.values(s.words).filter((w) => w.b >= MASTERED_BOX).length;
const grammarDone = (s) => Object.values(s.grammar).filter((g) => g.done).length;

export const ACHIEVEMENTS = [
  { id: "first", icon: "🐣", name: "Erster Schritt", desc: "Finish your first session", test: (s) => s.stats.sessions >= 1 },
  { id: "w25", icon: "📗", name: "Wortsammler", desc: "Learn 25 words", test: (s) => learnedCount(s) >= 25 },
  { id: "w100", icon: "📚", name: "Bücherwurm", desc: "Learn 100 words", test: (s) => learnedCount(s) >= 100 },
  { id: "w400", icon: "🏰", name: "Wortschatz", desc: "Learn 400 words", test: (s) => learnedCount(s) >= 400 },
  { id: "m50", icon: "🧠", name: "Langzeitgedächtnis", desc: "Master 50 words", test: (s) => masteredCount(s) >= 50 },
  { id: "s3", icon: "🔥", name: "Warm gelaufen", desc: "3-day streak", test: (s) => s.streak.best >= 3 },
  { id: "s7", icon: "🌋", name: "Eine Woche", desc: "7-day streak", test: (s) => s.streak.best >= 7 },
  { id: "s30", icon: "☄️", name: "Unaufhaltsam", desc: "30-day streak", test: (s) => s.streak.best >= 30 },
  { id: "perfect", icon: "💎", name: "Fehlerfrei", desc: "A session with zero mistakes", test: (s) => s.stats.perfect >= 1 },
  { id: "combo15", icon: "⚡", name: "Kettenreaktion", desc: "15× answer combo", test: (s) => s.stats.maxCombo >= 15 },
  { id: "g1", icon: "📐", name: "Grammatik-Fan", desc: "Pass a grammar lesson", test: (s) => grammarDone(s) >= 1 },
  { id: "g10", icon: "🏛️", name: "Grammatik-Profi", desc: "Pass 10 grammar lessons", test: (s) => grammarDone(s) >= 10 },
  { id: "blitz25", icon: "🌩️", name: "Blitzmerker", desc: "Score 25 in Artikel-Blitz", test: (s) => s.games.blitz >= 25 },
  { id: "match", icon: "🧩", name: "Paarweise", desc: "Score 1000 in Wort-Paare", test: (s) => s.games.match >= 1000 },
  { id: "gym", icon: "🏋️", name: "Verb-Athlet", desc: "Score 15 in the Verb Gym", test: (s) => s.games.gym >= 15 },
  { id: "custom", icon: "✍️", name: "Eigene Wörter", desc: "Add a word of your own", test: (s) => s.custom.length >= 1 },
  { id: "xp1000", icon: "🏆", name: "Tausender", desc: "Earn 1,000 XP", test: (s) => s.xp >= 1000 },
  { id: "l10", icon: "👑", name: "Level 10", desc: "Reach level 10", test: (s) => levelInfo(s.xp).level >= 10 },
];

function postProcess(before, s) {
  const lb = levelInfo(before.xp).level, la = levelInfo(s.xp).level;
  if (la > lb) emit({ type: "levelup", level: la, title: levelInfo(s.xp).title });
  for (const a of ACHIEVEMENTS) {
    if (!s.achievements[a.id] && a.test(s)) {
      s.achievements[a.id] = Date.now();
      emit({ type: "achievement", ach: a });
    }
  }
  const t = today();
  const dBefore = before.days[t];
  if (dBefore && before.goal && dBefore.xp < before.goal && s.days[t] && s.days[t].xp >= s.goal) emit({ type: "goal" });
}

export function claimQuest(id) {
  setState((s) => {
    const d = dayOf(s);
    if (d.quests.includes(id)) return;
    d.quests.push(id);
    s.xp += 15;
    d.xp += 15;
  });
}

/** A fresh journey, with any weekly bonus earned before it began added to the fund. */
function startJourney(s) {
  const j = newJourney();
  j.money += s.fundCredit || 0;
  s.fundCredit = 0;
  return j;
}

/** Change the journey (starting one if needed). `fn(journey, state)` mutates the draft; its return value is passed back. */
export function updateJourney(fn) {
  let out;
  setState((s) => {
    if (!s.journey) s.journey = startJourney(s);
    out = fn(s.journey, s);
    s.journey.updatedAt = Date.now();
  });
  return out;
}

/** Start a new journey after finishing one. The old one stays in `journeyLog` as a record. */
export function startNewJourney() {
  setState((s) => {
    if (s.journey) s.journeyLog = [...(s.journeyLog || []), archiveJourney(s.journey)];
    s.journey = startJourney(s);
    s.journey.updatedAt = Date.now();
  });
}

export function resetAll() {
  snapshot();
  state = initial();
  persist();
  listeners.forEach((l) => l());
}

export function importState(json) {
  const parsed = JSON.parse(json);
  if (!parsed || ![2, 3].includes(parsed.version)) throw new Error("Not a Deutsch Flashcard backup");
  snapshot();
  state = migrate({ ...initial(), ...parsed });
  persist();
  listeners.forEach((l) => l());
}

export const stats = { learnedCount, masteredCount, grammarDone };

// ── Custom decks ────────────────────────────────────────────────────────
const deckName = (c) => c.deck || "My words";

/** Add many custom words to a deck; words whose key already exists are skipped. Returns how many were added. */
export function addCustomWords(words, deck = "My words") {
  const have = new Set(state.custom.map((c) => `${c.art || ""}|${c.de}`.toLowerCase()));
  const fresh = [];
  for (const w of words) {
    const k = `${w.art || ""}|${w.de}`.toLowerCase();
    if (have.has(k)) continue;
    have.add(k);
    fresh.push({ ...w, deck, addedAt: Date.now() });
  }
  if (fresh.length) setState((s) => void s.custom.push(...fresh));
  return fresh.length;
}

export function deleteDeck(deck) {
  setState((s) => {
    s.custom = s.custom.filter((c) => deckName(c) !== deck);
  });
}

export function renameDeck(from, to) {
  const name = to.trim();
  if (!name) return;
  setState((s) => {
    s.custom.forEach((c) => {
      if (deckName(c) === from) c.deck = name;
    });
  });
}
