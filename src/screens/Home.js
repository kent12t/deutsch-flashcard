import React, { useMemo, useState } from "react";
import { useApp } from "../App";
import { Button, Ring, Bar, Speaker, Sheet, ArticleTag, Icon } from "../components/ui";
import { useStore, questsFor, claimQuest, weekFor, today, MASTERED_BOX, isDue } from "../lib/store";
import { LEVELS, UNITS } from "../data/curriculum";
import { grammarById } from "../data/grammar";
import { STORIES } from "../data/stories";
import { learnSession, practiceSession } from "../lib/questions";
import { displayDe } from "../lib/words";
import { play } from "../lib/fx";
import { InkStamp } from "../components/paper";
import WeekPlan from "../components/WeekPlan";
import { CITIES as JOURNEY_CITIES } from "../data/journey/route";
import { T, useT, t as tr } from "../lib/i18n";

export function unitProgress(unit, words, progress, grammar, stories = {}) {
  const uw = words.filter((w) => w.unit === unit.id);
  const learned = uw.filter((w) => progress[w.key]?.c > 0).length;
  const mastered = uw.filter((w) => progress[w.key]?.b >= MASTERED_BOX).length;
  const gDone = !!grammar[unit.grammar]?.done;
  const pct = uw.length ? learned / uw.length : 0;
  const hasStory = !!STORIES[unit.id];
  const sDone = !!stories[unit.id]?.done;
  return { total: uw.length, learned, mastered, gDone, hasStory, sDone, pct, complete: pct >= 0.8 && gDone && (!hasStory || sDone), words: uw };
}

export function pickNextUnit(progressByUnit, startLevel = "A1") {
  const from = Math.max(0, LEVELS.findIndex((l) => l.id === startLevel));
  const ok = new Set(LEVELS.slice(from).map((l) => l.id));
  return UNITS.find((u) => ok.has(u.level) && !progressByUnit[u.id].complete) || UNITS.find((u) => !progressByUnit[u.id].complete) || UNITS[UNITS.length - 1];
}

/** The next step in a unit: label + what to launch. Shared by Home, Practice and Onboarding. */
export function nextStep(unit, np, s, words, { startSession, openLesson, openStory }) {
  if (np.learned < np.total) return { label: tr("step.new"), run: () => startSession({ title: tr("title.newWords", { unit: unit.de }), questions: learnSession(np.words, s.words, words) }) };
  if (!np.gDone) return { label: tr("step.grammar"), run: () => openLesson(unit.grammar) };
  if (np.hasStory && !np.sDone) return { label: tr("step.dialog"), run: () => openStory(unit.id) };
  return { label: tr("step.practice"), run: () => startSession({ title: tr("title.practice", { unit: unit.de }), questions: practiceSession(np.words, s.words, words) }) };
}

export function useCurrentUnit() {
  const s = useStore();
  const { words } = useApp();
  return useMemo(() => {
    const byUnit = Object.fromEntries(UNITS.map((u) => [u.id, unitProgress(u, words, s.words, s.grammar, s.stories)]));
    const unit = pickNextUnit(byUnit, s.startLevel);
    return { unit, np: byUnit[unit.id], byUnit };
  }, [words, s.words, s.grammar, s.stories, s.startLevel]);
}

const CITY = { A1: "Berlin", A2: "Wien", B1: "Zürich" };

/** Entry to Die Reise: where you are and what day it is, or an invitation to start. */
function JourneyCard() {
  const { openJourney } = useApp();
  const j = useStore((s) => s.journey);
  return (
    <button className="hm-journey card" onClick={openJourney}>
      {j ? <InkStamp city={j.city} day={j.stamps.find((x) => x.city === j.city)?.day ?? j.day} size={58} /> : <span className="hm-journey-icon" aria-hidden="true">🧳</span>}
      <span className="hm-journey-text">
        <span className="eyebrow"><T k="journey.title" /></span>
        <b>{j ? <T k="journey.homeWhere" vars={{ city: JOURNEY_CITIES[j.city].de, d: j.day }} /> : <T k="journey.homeStart" />}</b>
      </span>
      <Icon name="chevron" size={18} />
    </button>
  );
}

/** Simple skyline silhouettes (currentColor), one landmark set per city. */
function Skyline({ city }) {
  const common = { viewBox: "0 0 320 64", preserveAspectRatio: "xMaxYMax meet", "aria-hidden": true, className: "hm-skyline", fill: "currentColor" };
  if (city === "Berlin")
    return (
      <svg {...common}>
        {/* Fernsehturm */}
        <rect x="252" y="14" width="2.4" height="30" />
        <rect x="251" y="40" width="4.4" height="24" />
        <circle cx="253.2" cy="34" r="7" />
        <path d="M250 7h6l-3 8z" />
        {/* Brandenburger Tor */}
        <rect x="150" y="30" width="72" height="5" />
        <rect x="156" y="22" width="60" height="6" />
        <path d="M178 22l8-7 8 7z" />
        {[154, 166, 178, 190, 202, 212].map((x) => (
          <rect key={x} x={x} y="35" width="5" height="29" />
        ))}
        {/* blocks */}
        <rect x="8" y="42" width="26" height="22" />
        <rect x="38" y="34" width="20" height="30" />
        <rect x="62" y="46" width="30" height="18" />
        <path d="M100 64V40h12v-8h14v32z" />
        <rect x="232" y="44" width="14" height="20" />
        <rect x="270" y="40" width="22" height="24" />
        <rect x="296" y="48" width="20" height="16" />
        <rect x="0" y="60" width="320" height="4" />
      </svg>
    );
  if (city === "Wien")
    return (
      <svg {...common}>
        {/* Riesenrad */}
        <g fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="232" cy="30" r="24" />
          <circle cx="232" cy="30" r="3" />
          <path d="M232 6v48M208 30h48M215 13l34 34M249 13l-34 34" />
          <path d="M224 64l8-34 8 34" />
        </g>
        {/* Stephansdom */}
        <path d="M116 64V34l-3-3 3-3V26h2V10l3-8 3 8v16h2v2l3 3-3 3v30z" />
        <path d="M130 64V40l14-8 12 8v24z" />
        <rect x="6" y="40" width="28" height="24" />
        <path d="M40 64V44l12-8 12 8v20z" />
        <rect x="72" y="46" width="30" height="18" />
        <rect x="166" y="42" width="28" height="22" />
        <rect x="270" y="38" width="24" height="26" />
        <rect x="298" y="46" width="22" height="18" />
        <rect x="0" y="60" width="320" height="4" />
      </svg>
    );
  return (
    <svg {...common}>
      {/* Alps */}
      <path d="M0 64L40 26l22 22 30-34 40 50z" opacity=".5" />
      <path d="M200 64l36-38 18 20 22-26 44 44z" opacity=".5" />
      {/* Grossmünster twin towers */}
      <rect x="132" y="28" width="12" height="36" />
      <rect x="150" y="28" width="12" height="36" />
      <path d="M130 28h16l-8-14zM148 28h16l-8-14z" />
      <rect x="126" y="44" width="42" height="20" />
      <rect x="176" y="46" width="22" height="18" />
      <path d="M18 64V46h14v-6h18v24z" />
      <rect x="56" y="50" width="24" height="14" />
      <rect x="86" y="42" width="18" height="22" />
      <path d="M208 64V44l10-8 10 8v20z" />
      <rect x="258" y="44" width="26" height="20" />
      {/* lake */}
      <rect x="0" y="60" width="320" height="4" opacity=".8" />
    </svg>
  );
}

export default function Home() {
  const s = useStore();
  const t = useT();
  const app = useApp();
  const { words, startSession } = app;
  const [openUnit, setOpenUnit] = useState(null);
  const [questsOpen, setQuestsOpen] = useState(false);
  const quests = questsFor(s);
  const week = weekFor(s);
  const [english, setEnglish] = useState({});
  const due = useMemo(() => words.filter((w) => isDue(s.words[w.key])), [words, s.words]);
  const dueUnique = [...new Map(due.map((w) => [w.key, w])).values()];

  const { unit: nextUnit, np, byUnit: progressByUnit } = useCurrentUnit();
  const nextIdx = UNITS.indexOf(nextUnit);

  const wotd = useMemo(() => {
    const pool = words.filter((w) => w.src === "core" && w.level !== "A1");
    let h = 0;
    for (const c of today()) h = (h * 33 + c.charCodeAt(0)) >>> 0;
    return pool[h % pool.length];
  }, [words]);

  const step = nextStep(nextUnit, np, s, words, app);
  const isFresh = s.xp === 0;
  const questsDone = quests.filter((q) => q.done).length;
  const claimable = quests.filter((q) => q.done && !q.claimed).length;

  return (
    <div className="page hm-page">
      <section className="hm-continue card">
        <div className="hm-cont-top">
          <span className="hm-cont-icon">{nextUnit.icon}</span>
          <div className="hm-cont-text">
            <span className="muted small">
              {nextUnit.level} · {step.label}
            </span>
            <b>{nextUnit.de}</b>
          </div>
        </div>
        <div className="hm-cont-actions">
          <Button size="lg" onClick={step.run}>
            <T k={isFresh ? "home.startLearning" : "home.continue"} /> <Icon name="chevron" size={18} />
          </Button>
          {dueUnique.length > 0 && (
            <button className="hm-due" onClick={() => startSession({ title: t("title.dailyReview"), mode: "review", questions: practiceSession(dueUnique, s.words, words, { count: 15 }) })}>
              🔁 <T k="home.due" vars={{ n: dueUnique.length }} />
            </button>
          )}
        </div>
      </section>

      <JourneyCard />

      <section className={`hm-quests ${questsOpen ? "open" : ""}`}>
        <button className="hm-quests-bar" onClick={() => setQuestsOpen((o) => !o)} aria-expanded={questsOpen}>
          <span>
            ⚡ <T k="home.quests" vars={{ done: questsDone, total: quests.length }} />
          </span>
          {claimable > 0 && <span className="hm-claim-dot"><T k="home.toClaim" vars={{ n: claimable }} /></span>}
          <span className="hm-chev" aria-hidden>
            ▾
          </span>
        </button>
        {questsOpen && (
          <div className="hm-quests-list">
            {quests.map((q) => (
              <div key={q.id} className={`quest ${q.done ? "done" : ""}`}>
                <span className="quest-icon" aria-hidden="true">{q.icon}</span>
                <div className="quest-body">
                  <div className="quest-text" lang="de">{tr(`tg.${q.id}`, { n: q.goal }, "de")}</div>
                  {english[q.id] && <div className="quest-en muted small" lang="en">{tr(`tg.${q.id}`, { n: q.goal }, "en")}</div>}
                  <button className="quest-tr" onClick={() => setEnglish((e) => ({ ...e, [q.id]: !e[q.id] }))} aria-expanded={!!english[q.id]}>
                    <T k={english[q.id] ? "tg.hide" : "tg.english"} />
                  </button>
                  <Bar value={q.value / q.goal} color={q.done ? "var(--ok)" : "var(--gold)"} thin />
                </div>
                {q.claimed ? (
                  <span className="quest-claimed">✓</span>
                ) : q.done ? (
                  <button
                    className="btn btn-gold btn-sm"
                    onClick={() => {
                      play("combo");
                      claimQuest(q.id);
                    }}
                  >
                    <T k="home.claim" />
                  </button>
                ) : (
                  <span className="muted small">
                    {q.value}/{q.goal}
                  </span>
                )}
              </div>
            ))}
            <WeekPlan week={week} />
          </div>
        )}
      </section>

      {LEVELS.map((lv) => {
        const units = UNITS.filter((u) => u.level === lv.id);
        const done = units.filter((u) => progressByUnit[u.id].complete).length;
        const city = CITY[lv.id];
        return (
          <section key={lv.id} className="hm-level">
            <div className="hm-level-head">
              <div className="hm-level-text">
                <h2>{city}</h2>
                <p className="muted small">{lv.name}</p>
                <span className="hm-level-count">
                  <T k="home.stations" vars={{ done, total: units.length }} />
                </span>
              </div>
              <Skyline city={city} />
            </div>
            <div className="hm-track">
              {units.map((u) => {
                const p = progressByUnit[u.id];
                const current = u.id === nextUnit.id;
                const future = !p.complete && !current && UNITS.indexOf(u) > nextIdx;
                return (
                  <button key={u.id} className={`hm-station ${p.complete ? "complete" : ""} ${current ? "current" : ""} ${future ? "future" : ""}`} onClick={() => setOpenUnit(u)}>
                    <span className="hm-node">
                      <Ring value={p.pct} size={58} stroke={5} color={p.complete ? "var(--ok)" : "var(--gold)"}>
                        <span className="unit-icon">{u.icon}</span>
                      </Ring>
                      {p.complete && <span className="hm-stamp">✓</span>}
                    </span>
                    <span className="hm-station-text">
                      <b>{u.de}</b>
                      <span className="muted small">{u.en}</span>
                      <span className="unit-meta">
                        <T k="home.unitWords" vars={{ learned: p.learned, total: p.total }} />
                        {p.gDone ? " · 📐✓" : ""}
                        {p.sDone ? " · 🎭✓" : ""} {u.quiz ? <span className="chip tiny"><T k="home.classChip" /></span> : null}
                      </span>
                    </span>
                    {current && <span className="now-tag"><T k="home.upNext" /></span>}
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}

      {wotd && (
        <section className={`card hm-wotd g-${wotd.art || "none"}`}>
          <div>
            <div className="muted small">Wort des Tages</div>
            <div className="hm-wotd-word">
              <ArticleTag art={wotd.art} /> {wotd.de}
            </div>
            <div className="muted small">
              {wotd.en}
              {wotd.pl && wotd.pl !== wotd.de ? ` · Pl. ${wotd.pl}` : ""}
            </div>
          </div>
          <Speaker text={displayDe(wotd)} />
        </section>
      )}

      <UnitSheet unit={openUnit} onClose={() => setOpenUnit(null)} progress={openUnit && progressByUnit[openUnit.id]} />
    </div>
  );
}

function UnitSheet({ unit, onClose, progress }) {
  const s = useStore();
  const t = useT();
  const { words, startSession, openLesson, openStory } = useApp();
  if (!unit) return null;
  const g = grammarById[unit.grammar];
  const story = STORIES[unit.id];
  const left = progress.total - progress.learned;
  const go = (cfg) => {
    onClose();
    startSession(cfg);
  };
  return (
    <Sheet open title={`${unit.icon} ${unit.de}`} onClose={onClose}>
      <p className="muted">
        {unit.en} · {unit.level}
        {unit.quiz ? ` · ${t("unit.fromClass", { n: unit.quiz })}` : ""}
      </p>
      <div className="unit-stats">
        <div>
          <b>{progress.learned}</b>
          <span><T k="unit.learned" /></span>
        </div>
        <div>
          <b>{progress.mastered}</b>
          <span><T k="unit.mastered" /></span>
        </div>
        <div>
          <b>{progress.total}</b>
          <span><T k="unit.words" /></span>
        </div>
      </div>
      <div className="sheet-actions">
        <button className="action-row" onClick={() => go({ title: t("title.newWords", { unit: unit.de }), questions: learnSession(progress.words, s.words, words) })} disabled={left === 0}>
          <span className="action-icon">🌱</span>
          <span>
            <b><T k="unit.learnNew" /></b>
            <small><T k={left ? "unit.wordsLeft" : "unit.allIntroduced"} vars={{ n: left }} /></small>
          </span>
          <Icon name="chevron" />
        </button>
        <button className="action-row" onClick={() => go({ title: t("title.practice", { unit: unit.de }), questions: practiceSession(progress.words.filter((w) => s.words[w.key]), s.words, words) })} disabled={progress.learned === 0}>
          <span className="action-icon">🎯</span>
          <span>
            <b><T k="unit.practise" /></b>
            <small><T k="unit.practiseSub" /></small>
          </span>
          <Icon name="chevron" />
        </button>
        {g && (
          <button
            className="action-row"
            onClick={() => {
              onClose();
              openLesson(g.id);
            }}
          >
            <span className="action-icon">{g.icon}</span>
            <span>
              <b><T k="unit.grammar" vars={{ title: g.title }} /></b>
              <small>{progress.gDone ? <T k="unit.completedBest" vars={{ pct: Math.round((s.grammar[g.id]?.best || 0) * 100) }} /> : g.en}</small>
            </span>
            {progress.gDone ? <span className="done-tag inline">✓</span> : <Icon name="chevron" />}
          </button>
        )}
        {story && (
          <button
            className="action-row"
            onClick={() => {
              onClose();
              openStory(unit.id);
            }}
          >
            <span className="action-icon">🎭</span>
            <span>
              <b><T k="unit.dialog" vars={{ title: story.title }} /></b>
              <small>{progress.sDone ? <T k="unit.dialogBest" vars={{ a: s.stories[unit.id]?.best || 0, b: story.questions.length }} /> : <T k="unit.dialogSub" />}</small>
            </span>
            {progress.sDone ? <span className="done-tag inline">✓</span> : <Icon name="chevron" />}
          </button>
        )}
        <button className="action-row" onClick={() => go({ title: t("title.exam", { unit: unit.de }), questions: practiceSession(progress.words, s.words, words, { count: 15, strict: true }) })}>
          <span className="action-icon">📝</span>
          <span>
            <b><T k="common.examMode" /></b>
            <small><T k={unit.quiz ? "unit.examSubQuiz" : "unit.examSub"} /></small>
          </span>
          <Icon name="chevron" />
        </button>
      </div>
      <details className="word-preview">
        <summary><T k="unit.wordList" vars={{ n: progress.total }} /></summary>
        <ul>
          {progress.words.map((w) => (
            <li key={w.key + w.en}>
              <span>
                <ArticleTag art={w.art} /> {w.de}
              </span>
              <span className="muted">{w.en}</span>
            </li>
          ))}
        </ul>
      </details>
    </Sheet>
  );
}
