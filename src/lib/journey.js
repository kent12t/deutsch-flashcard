// Die Reise: pure journey rules. Functions take the journey object (s.journey) and
// mutate it in place, the same way store.js mutates a setState draft. See docs/journey.md.
import { CITIES, LEGS, TRAINS, START, FINISH, DAYS, START_MONEY, STAY_DAYS } from "../data/journey/route";
import { EPISODES } from "../data/journey";

const LEVEL_RANK = { A1: 1, A2: 2, B1: 3 };
/** € earned per correct answer on a train ride or a work shift. */
export const RIDE_PAY = 2;
export const WORK_PAY = 3;
export const WORK_QUESTIONS = 10;

export function newJourney(now = Date.now()) {
  return {
    startedAt: now,
    city: START,
    day: 1,
    money: START_MONEY,
    path: [{ city: START, day: 1 }],
    stamps: [{ city: START, day: 1 }],
    done: {}, // city → day the episode was finished
    postcards: {}, // city → { lines: [de…], day }
    items: [],
    ride: null, // { to, train, price } while a train ride is in progress
    arrival: null, // the last arrival, until the journey screen has shown it
    finished: null, // { day } once you reach the finish
  };
}

export const levelOk = (cityLevel, learnerLevel) => (LEVEL_RANK[learnerLevel] || 1) >= (LEVEL_RANK[cityLevel] || 1);
export const hasEpisode = (city) => !!EPISODES[city];
export const daysLeft = (j) => DAYS - j.day + 1;

/** Every connection out of the current city, with why it can't be taken (if it can't). */
export function departures(j, learnerLevel) {
  const out = [];
  for (const leg of LEGS) {
    const to = leg.a === j.city ? leg.b : leg.b === j.city ? leg.a : null;
    if (!to) continue;
    for (const [train, price] of Object.entries(leg.trains)) {
      const city = CITIES[to];
      const blocked = !levelOk(city.level, learnerLevel) ? "level" : price > j.money ? "money" : null;
      out.push({ to, train, price, days: TRAINS[train].days, level: city.level, blocked, visited: j.stamps.some((s) => s.city === to) });
    }
  }
  return out.sort((x, y) => x.to.localeCompare(y.to) || x.days - y.days || y.price - x.price);
}

/** True when nothing affordable leaves the city: the player has to work a shift first. */
export function stranded(j, learnerLevel) {
  const legs = departures(j, learnerLevel);
  return legs.length > 0 && legs.every((d) => d.blocked) && legs.some((d) => d.blocked === "money");
}

/** Buy a ticket. The ride (a practice session) happens next; arrive() completes it. */
export function depart(j, { to, train, price }) {
  if (j.ride || j.finished) return false;
  if (price > j.money) return false;
  j.money -= price;
  j.ride = { to, train, price };
  return true;
}

/** Finish the ride: move to the city, stamp the passport on a first visit, pay for correct answers. */
export function arrive(j, correct = 0) {
  if (!j.ride) return null;
  const { to, train } = j.ride;
  const earned = Math.max(0, correct) * RIDE_PAY;
  j.day += TRAINS[train].days;
  j.money += earned;
  j.city = to;
  j.ride = null;
  j.path.push({ city: to, day: j.day });
  const first = !j.stamps.some((s) => s.city === to);
  if (first) j.stamps.push({ city: to, day: j.day });
  if (to === FINISH) j.finished = { day: j.day };
  const result = { earned, first, finished: to === FINISH };
  j.arrival = { city: to, train, day: j.day, ...result }; // shown once by the journey screen, then cleared
  return result;
}

/** Leave the ticket unused (the ride was abandoned): refund it. */
export function cancelRide(j) {
  if (!j.ride) return;
  j.money += j.ride.price;
  j.ride = null;
}

/** A work shift in the current city: one day, paid per correct answer. */
export function work(j, correct = 0) {
  const earned = Math.max(0, correct) * WORK_PAY;
  j.day += 1;
  j.money += earned;
  return earned;
}

/** Days or money changed by a scene. Money never drops below zero. */
export function applyEffect(j, { days = 0, money = 0 } = {}) {
  j.day = Math.max(1, j.day + days);
  j.money = Math.max(0, j.money + money);
}

export function addItem(j, id) {
  if (!j.items.includes(id)) j.items.push(id);
}

/** Close the city's episode: the stay costs STAY_DAYS, and the postcard is kept. */
export function finishEpisode(j, city, postcard) {
  const first = !j.done[city];
  if (first && city !== FINISH) j.day += STAY_DAYS; // the finale takes no days: the story is already over
  j.done[city] = j.done[city] || j.day;
  if (postcard) j.postcards[city] = { lines: postcard, day: j.day };
  return first;
}

// ── Conditional nodes and the finale ────────────────────────────────

/** Did the journey end by day 80? Before it ends, today's day counts. */
export const onTime = (j) => (j.finished?.day ?? j.day) <= DAYS;

/** The conditions a `{ if, go }` node may name: "onTime", "late" and "item:<id>". */
export function holds(cond, j) {
  if (cond === "onTime") return onTime(j);
  if (cond === "late") return !onTime(j);
  if (cond.startsWith("item:")) return j.items.includes(cond.slice(5));
  return false;
}

export const knownCondition = (cond) => cond === "onTime" || cond === "late" || /^item:.+/.test(cond);

/**
 * Lines from the postcards the player wrote, for Hedda to read back: up to `n` cards (never the
 * finish's own), spread over the journey, each with its first line after the greeting.
 */
export function recallCards(j, n = 3) {
  const cards = Object.entries(j.postcards || {})
    .filter(([city, c]) => city !== FINISH && c?.lines?.length > 1)
    .sort((a, b) => a[1].day - b[1].day);
  if (cards.length <= n) return cards.map(([city, c]) => ({ city, line: c.lines[1] }));
  const picked = [];
  for (let k = 0; k < n; k++) picked.push(cards[Math.round((k * (cards.length - 1)) / Math.max(1, n - 1))]);
  return [...new Set(picked)].map(([city, c]) => ({ city, line: c.lines[1] }));
}

/** What a finished journey leaves behind when a new one starts: the route, stamps and cards. */
export function archiveJourney(j) {
  return { startedAt: j.startedAt, finished: j.finished, stamps: j.stamps, postcards: j.postcards, path: j.path };
}
