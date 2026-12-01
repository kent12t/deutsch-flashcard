// Die Reise: the story mode. See docs/journey.md.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "../App";
import { Button, Header, Icon, Sheet } from "../components/ui";
import { InkStamp, RareStamp, PostcardBack, PostcardFront, Ticket, ItemDoc, pickUp } from "../components/paper";
import { CITIES, COUNTRIES, TRAINS, DAYS, STAY_DAYS, FINISH } from "../data/journey/route";
import { EPISODES, ITEMS } from "../data/journey";
import { departures, depart, arrive, cancelRide, work, applyEffect, addItem, finishEpisode, stranded, holds, recallCards, RIDE_PAY, WORK_PAY, WORK_QUESTIONS } from "../lib/journey";
import WeekPlan from "../components/WeekPlan";
import { useStore, getState, weekFor, setState, updateJourney, startNewJourney, addXP, dayOf, isDue } from "../lib/store";
import { logMistake } from "../lib/mistakes";
import { practiceSession, shuffle } from "../lib/questions";
import { currentLevel, T, useT } from "../lib/i18n";
import { play, speak, confetti, ambience } from "../lib/fx";

const XP_PER_CORRECT = 5;
const XP_FINISH = 10;

export default function Journey() {
  const journey = useStore((s) => s.journey);
  const [view, setView] = useState("hub"); // hub | episode | board | passport | album | suitcase
  if (!journey) return <Intro />;
  if (view === "episode") return <Episode city={journey.city} onDone={() => setView("hub")} />;
  if (view === "board") return <Board onBack={() => setView("hub")} />;
  if (view === "passport") return <Passport onBack={() => setView("hub")} />;
  if (view === "album") return <Album onBack={() => setView("hub")} />;
  if (view === "suitcase") return <Suitcase onBack={() => setView("hub")} />;
  return <Hub go={setView} />;
}

// ── Intro ────────────────────────────────────────────────────────────
function Intro() {
  const { close } = useApp();
  return (
    <div className="lesson journey">
      <Header title={<T k="journey.title" />} onBack={close} />
      <div className="page jr-intro">
        <div className="jr-album-cover" aria-hidden="true">
          <span className="jr-album-label">Hedda · 1974</span>
          <InkStamp city="berlin" day={1} size={96} />
        </div>
        <h2><T k="journey.introTitle" /></h2>
        <p><T k="journey.intro1" /></p>
        <p><T k="journey.intro2" /></p>
        <Button
          size="lg"
          block
          onClick={() => {
            updateJourney(() => {});
            play("stamp");
          }}
        >
          <T k="journey.begin" />
        </Button>
      </div>
    </div>
  );
}

// ── Hub ──────────────────────────────────────────────────────────────
function Hub({ go }) {
  const { close } = useApp();
  const s = useStore();
  const j = s.journey;
  const city = CITIES[j.city];
  const ep = EPISODES[j.city];
  const level = useMemo(() => currentLevel(s), [s.words, s.grammar, s.stories, s.startLevel, s.custom]);
  const startRide = useRide();
  const startWork = useWork();
  const t = useT();
  const isStranded = !j.ride && !j.finished && stranded(j, level);
  const left = DAYS - j.day + 1;

  return (
    <div className="lesson journey">
      <Header title={<T k="journey.title" />} onBack={close} />
      <div className="page jr-hub">
        <div className="jr-status">
          <div className={`jr-clock ${left < 0 ? "late" : ""}`}>
            <span className="eyebrow"><T k="journey.dayLabel" /></span>
            <b>{j.day}</b>
            <small>/ {DAYS}</small>
          </div>
          <div className="jr-fund">
            <span className="eyebrow"><T k="journey.fund" /></span>
            <b>{j.money} €</b>
          </div>
        </div>

        <section className="jr-city">
          <PostcardFront city={j.city} />
          <div className="jr-city-body">
            <div className="eyebrow">{COUNTRIES[city.country].de} · {city.level}</div>
            <h2>{city.de}</h2>
            {j.finished ? (
              <>
                <Finished day={j.finished.day} />
                {ep && !j.done[j.city] ? (
                  <Button size="lg" block onClick={() => go("episode")}>
                    <T k="journey.visitHedda" />
                  </Button>
                ) : (
                  <>
                    <Button size="lg" block onClick={() => go("album")}>
                      <T k="journey.fullAlbum" />
                    </Button>
                    <Button variant="secondary" block onClick={() => confirm(t("journey.newJourneyConfirm")) && startNewJourney()}>
                      <T k="journey.newJourney" />
                    </Button>
                  </>
                )}
              </>
            ) : j.ride ? (
              <>
                <p className="muted"><T k="journey.rideWaiting" vars={{ city: CITIES[j.ride.to].de }} /></p>
                <Button size="lg" block onClick={() => startRide(j.ride)}>
                  <T k="journey.board" />
                </Button>
                <Button variant="ghost" block onClick={() => updateJourney((jj) => cancelRide(jj))}>
                  <T k="journey.refund" />
                </Button>
              </>
            ) : (
              <>
                {ep ? (
                  <>
                    <p className="muted">{ep.setting}</p>
                    <Button size="lg" block variant={j.done[j.city] ? "secondary" : "primary"} onClick={() => go("episode")}>
                      <T k={j.done[j.city] ? "journey.replay" : "journey.explore"} vars={{ city: city.de }} />
                    </Button>
                  </>
                ) : (
                  <p className="muted"><T k="journey.toBeContinued" /></p>
                )}
                <Button size="lg" block variant={ep && !j.done[j.city] ? "secondary" : "primary"} onClick={() => go("board")}>
                  <T k="journey.depart" />
                </Button>
                {isStranded && (
                  <div className="jr-stranded">
                    <p className="small"><T k="journey.stranded" /></p>
                    <Button variant="gold" block onClick={startWork}>
                      <T k="journey.work" vars={{ pay: WORK_PAY }} />
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>

        <div className="jr-week"><WeekPlan week={weekFor(s)} /></div>

        <nav className="jr-collections">
          <button className="jr-col" onClick={() => go("passport")}>
            <span className="jr-col-icon" aria-hidden="true">🛂</span>
            <b><T k="journey.passport" /></b>
            <small><T k={j.stamps.length === 1 ? "journey.stamps1" : "journey.stamps"} vars={{ n: j.stamps.length }} /></small>
          </button>
          <button className="jr-col" onClick={() => go("album")}>
            <span className="jr-col-icon" aria-hidden="true">📮</span>
            <b><T k="journey.album" /></b>
            <small><T k={Object.keys(j.postcards).length === 1 ? "journey.cards1" : "journey.cards"} vars={{ n: Object.keys(j.postcards).length }} /></small>
          </button>
          <button className="jr-col" onClick={() => go("suitcase")}>
            <span className="jr-col-icon" aria-hidden="true">🧳</span>
            <b><T k="journey.suitcase" /></b>
            <small><T k={j.items.length === 1 ? "journey.things1" : "journey.things"} vars={{ n: j.items.length }} /></small>
          </button>
        </nav>
      </div>
      {j.arrival && <Arrival arrival={j.arrival} />}
    </div>
  );
}

function Finished({ day }) {
  return (
    <div className="jr-finished">
      <h3><T k="journey.finishedTitle" /></h3>
      <p className="muted"><T k={day <= DAYS ? "journey.finishedWon" : "journey.finishedLate"} vars={{ d: day }} /></p>
    </div>
  );
}

/** Shown once after a ride: the gong, the stamp landing, what the ride paid. */
function Arrival({ arrival }) {
  const city = CITIES[arrival.city];
  useEffect(() => {
    play("gong");
    const t = arrival.first ? setTimeout(() => play("stamp"), 650) : null;
    if (arrival.finished) confetti(160);
    return () => clearTimeout(t);
  }, []);
  const dismiss = () => updateJourney((j) => void (j.arrival = null));
  return (
    <div className="levelup-backdrop" onClick={dismiss}>
      <div className="levelup jr-arrival" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby="jr-arr-title">
        {arrival.first ? <InkStamp city={arrival.city} day={arrival.day} size={150} fresh /> : <div className="big-emoji">🚉</div>}
        <h2 id="jr-arr-title">
          <T k={arrival.first ? "journey.welcome" : "journey.backAgain"} vars={{ city: city.de }} />
        </h2>
        <p className="muted">
          <T k="journey.dayOnly" vars={{ d: arrival.day }} />
          {arrival.earned > 0 && (
            <>
              {" · "}
              <T k="journey.earned" vars={{ n: arrival.earned }} />
            </>
          )}
        </p>
        <Button size="lg" block onClick={dismiss}>
          <T k="common.continue" />
        </Button>
      </div>
    </div>
  );
}

// ── Train rides and work shifts (practice sessions) ─────────────────
/** Words for a ride: due words on a night train, then words you've seen from the destination's unit, then diary words, then anything you've seen. Unseen unit words fill the gap. */
function rideWords(to, train, s, words) {
  const ride = TRAINS[train].ride;
  const unit = CITIES[to].unit;
  const seen = (w) => !!s.words[w.key];
  const diary = new Set((s.mistakes || []).map((m) => m.key).filter(Boolean));
  const groups = [
    ride.review ? words.filter((w) => isDue(s.words[w.key])) : [],
    words.filter((w) => w.unit === unit && seen(w)),
    words.filter((w) => diary.has(w.key)),
    words.filter(seen),
    words.filter((w) => w.unit === unit && !seen(w)),
  ];
  const out = [];
  const have = new Set();
  for (const g of groups)
    for (const w of shuffle(g)) {
      if (out.length >= ride.questions) return out;
      if (!have.has(w.key)) (have.add(w.key), out.push(w));
    }
  return out;
}

function useRide() {
  const { words, startSession } = useApp();
  const t = useT();
  return (ride) => {
    const s = getState();
    const list = rideWords(ride.to, ride.train, s, words);
    play("horn");
    startSession({
      title: t("journey.rideTitle", { train: TRAINS[ride.train].label, city: CITIES[ride.to].de }),
      questions: practiceSession(list, s.words, words, { count: list.length }),
      mode: TRAINS[ride.train].ride.review ? "review" : "journey",
      ride: true,
      back: { type: "journey" },
      onFinish: ({ correct }) => updateJourney((j, s) => (dayOf(s).rides++, arrive(j, correct))),
    });
  };
}

function useWork() {
  const { words, startSession } = useApp();
  const t = useT();
  return () => {
    const s = getState();
    const city = getState().journey.city;
    const list = rideWords(city, "BUS", s, words).slice(0, WORK_QUESTIONS);
    startSession({
      title: t("journey.workTitle", { city: CITIES[city].de }),
      questions: practiceSession(list, s.words, words, { count: list.length }),
      mode: "journey",
      back: { type: "journey" },
      onFinish: ({ correct }) => updateJourney((j, s) => (dayOf(s).shifts++, work(j, correct))),
    });
  };
}

// ── Departures board ────────────────────────────────────────────────
function Board({ onBack }) {
  const s = useStore();
  const j = s.journey;
  const t = useT();
  const level = useMemo(() => currentLevel(s), [s.words, s.grammar, s.stories, s.startLevel, s.custom]);
  const legs = departures(j, level);
  const [pick, setPick] = useState(null);
  const startRide = useRide();

  function buy() {
    const ride = { to: pick.to, train: pick.train, price: pick.price };
    if (!updateJourney((jj) => depart(jj, ride))) return;
    play("ticket");
    setPick(null);
    setTimeout(() => startRide(ride), 350);
  }

  return (
    <div className="lesson journey">
      <Header title={<T k="journey.boardTitle" vars={{ city: CITIES[j.city].de }} />} onBack={onBack} />
      <div className="page">
        <div className="jr-board" role="table" aria-label={t("journey.boardTitle", { city: CITIES[j.city].de })}>
          <div className="jr-row jr-row-head" role="row">
            <span role="columnheader"><T k="journey.colTime" /></span>
            <span role="columnheader"><T k="journey.colTrain" /></span>
            <span role="columnheader"><T k="journey.colTo" /></span>
            <span role="columnheader"><T k="journey.colPrice" /></span>
          </div>
          {legs.map((d, i) => (
            <button key={`${d.to}-${d.train}`} role="row" className={`jr-row ${d.blocked ? "blocked" : ""}`} disabled={!!d.blocked} onClick={() => setPick(d)}>
              <span role="cell" className="jr-time">{boardTime(i)}</span>
              <span role="cell" className="jr-train">{TRAINS[d.train].label}</span>
              <span role="cell" className="jr-to">
                <span>
                  {CITIES[d.to].de}
                  {d.visited && <span className="jr-seen" aria-label={t("journey.visited")}> ✓</span>}
                </span>
                <small>
                  {d.blocked === "level" ? (
                    <T k="journey.lockedLevel" vars={{ level: d.level }} />
                  ) : d.blocked === "money" ? (
                    <T k="journey.tooExpensive" />
                  ) : (
                    <T k={d.days === 1 ? "journey.day1" : "journey.daysN"} vars={{ n: d.days }} />
                  )}
                </small>
              </span>
              <span role="cell" className="jr-price">{d.price} €</span>
            </button>
          ))}
        </div>
        <p className="muted small"><T k="journey.boardHint" vars={{ pay: RIDE_PAY }} /></p>
      </div>
      <Sheet open={!!pick} onClose={() => setPick(null)} title={pick ? t("journey.rideTitle", { train: TRAINS[pick.train].label, city: CITIES[pick.to].de }) : ""}>
        {pick && (
          <div className="jr-buy">
            <Ticket from={j.city} to={pick.to} train={pick.train} price={pick.price} day={j.day + pick.days} />
            <p className="muted small">
              <T k={TRAINS[pick.train].ride.review ? "journey.nightHint" : "journey.rideHint"} vars={{ n: TRAINS[pick.train].ride.questions, pay: RIDE_PAY }} />
            </p>
            <Button size="lg" block onClick={buy}>
              <T k="journey.buy" vars={{ price: pick.price }} />
            </Button>
          </div>
        )}
      </Sheet>
    </div>
  );
}

/** Departure times for the board: morning onwards, roughly every 40 minutes. */
const boardTime = (i) => {
  const m = 7 * 60 + 12 + i * 41;
  return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

// ── Episode player ──────────────────────────────────────────────────
function Episode({ city, onDone }) {
  const ep = EPISODES[city];
  const t = useT();
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const [pos, setPos] = useState({ scene: "start", i: 0 });
  const [log, setLog] = useState([]); // past nodes, with what was picked
  const [sent, setSent] = useState(null);
  const run = useRef({ days: 0, money: 0, items: [], correct: 0, graded: 0 });
  const endRef = useRef(null);
  const pageRef = useRef(null);
  const node = ep.scenes[pos.scene]?.[pos.i];

  // the episode's ambience bed; a node { ambience } changes it mid-episode, and leaving stops it
  useEffect(() => {
    ambience(ep.ambience || null);
    return () => ambience(null);
  }, [city]);

  // entering a node: speak lines, hand over items, follow jumps
  useEffect(() => {
    if (!node) return;
    if (node.go && Object.keys(node).length === 1) return void setPos({ scene: node.go, i: 0 });
    if ("ambience" in node && Object.keys(node).length === 1) {
      ambience(node.ambience);
      return void setPos({ scene: pos.scene, i: pos.i + 1 });
    }
    if (node.if) return void setPos(holds(node.if, getState().journey) ? { scene: node.go, i: 0 } : { scene: pos.scene, i: pos.i + 1 });
    if (node.who && autoSpeak) speak(node.de);
    if (node.item) {
      pickUp();
      if (!run.current.items.includes(node.item)) run.current.items.push(node.item);
    }
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [pos]);

  // whenever the page grows (new node, receipt, revealed text, effect chip...), keep its end in view
  useEffect(() => {
    const el = pageRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let h = el.offsetHeight;
    const ro = new ResizeObserver(() => {
      if (el.offsetHeight > h) endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      h = el.offsetHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [sent]);

  function advance(entry = {}, go) {
    setLog((l) => [...l, { node, ...entry }]);
    if (node.effect) {
      run.current.days += node.effect.days || 0;
      run.current.money += node.effect.money || 0;
    }
    if (go) return setPos({ scene: go, i: 0 });
    const list = ep.scenes[pos.scene];
    if (pos.i + 1 < list.length) setPos({ scene: pos.scene, i: pos.i + 1 });
    else setPos({ scene: pos.scene, i: list.length }); // ran out without a postcard: shouldn't happen (tests check)
  }

  function answerAsk(i) {
    const ok = i === node.ask.a;
    run.current.graded++;
    if (ok) run.current.correct++;
    play(ok ? "correct" : "wrong");
    return ok;
  }

  function choose(o) {
    const graded = o.ok !== undefined;
    if (graded) run.current.graded++;
    if (o.ok === true) run.current.correct++;
    if (o.ok === false) {
      play("wrong");
      const right = node.choose.find((x) => x.ok !== false);
      setState((s) => logMistake(s, { t: Date.now(), key: null, cat: "scene", prompt: ep.title, given: o.de, answer: right?.de || "", why: o.why }));
    } else play(graded ? "correct" : "tap");
    if (o.effect) {
      run.current.days += o.effect.days || 0;
      run.current.money += o.effect.money || 0;
    }
    return o;
  }

  function send(lines) {
    const r = run.current;
    const first = !getState().journey?.done[city];
    const xp = first ? r.correct * XP_PER_CORRECT + XP_FINISH : 3;
    updateJourney((j, s) => {
      r.items.forEach((id) => addItem(j, id));
      if (first) applyEffect(j, { days: r.days, money: r.money });
      finishEpisode(j, city, lines);
      addXP(s, xp);
      dayOf(s).stories++;
      dayOf(s).postcards++;
    });
    play("postcard");
    setSent({ lines, xp, first });
  }

  if (sent) {
    const j = getState().journey;
    return (
      <div className="lesson journey">
        <Header title={ep.title} onBack={onDone} />
        <div className="page jr-sent">
          <div className="jr-card-pair">
            <PostcardFront city={city} />
            <PostcardBack city={city} lines={sent.lines} day={j.postcards[city]?.day} />
          </div>
          <h2><T k="journey.sent" /></h2>
          <p className="muted">
            <T k="journey.sentText" vars={{ city: CITIES[city].de }} />
            {sent.first && city !== FINISH && (
              <>
                {" "}
                <T k="journey.stayNote" vars={{ n: STAY_DAYS + run.current.days }} />
              </>
            )}
          </p>
          <div className="summary-stats">
            <div className="stat-tile gold">
              <span>XP</span>
              <b>+{sent.xp}</b>
            </div>
            <div className="stat-tile blue">
              <span><T k="journey.dayLabel" /></span>
              <b>{j.day}</b>
            </div>
          </div>
          <Button size="lg" block onClick={onDone}>
            <T k="journey.backToJourney" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="lesson journey">
      <Header title={ep.title} onBack={onDone} />
      <div ref={pageRef} className="page jr-episode" aria-live="polite">
        {log.map((e, i) => (
          <Past key={i} entry={e} />
        ))}
        {node && !node.if && !(node.go && Object.keys(node).length === 1) && (
          <Current key={`${pos.scene}-${pos.i}`} node={node} t={t} onNext={advance} onAsk={answerAsk} onChoose={choose} onSend={send} />
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

function Line({ node }) {
  const [open, setOpen] = useState(false);
  const t = useT();
  return (
    <div className="ep-line">
      <div className="story-who">
        <span className="story-chip">{node.who}</span>
        <button type="button" className="speaker" aria-label={t("ui.listen", { text: node.de })} onClick={() => speak(node.de)}>
          <Icon name="volume" size={18} />
        </button>
      </div>
      <button type="button" className="story-bubble" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="story-de">{node.de}</span>
        {open ? <span className="story-en">{node.en}</span> : <span className="story-hint"><T k="story.tapEnglish" /></span>}
      </button>
    </div>
  );
}

/** Hedda reads back lines from the postcards the player wrote. */
function Recall({ n }) {
  const cards = useMemo(() => recallCards(getState().journey, n), [n]);
  return (
    <div className="ep-recall">
      {cards.map((c) => (
        <figure key={c.city}>
          <figcaption>{CITIES[c.city].de}</figcaption>
          <blockquote lang="de">{c.line}</blockquote>
        </figure>
      ))}
    </div>
  );
}

const money = (n) => `${n > 0 ? "+" : "−"}${Math.abs(n)} €`;

function EffectChip({ effect, note }) {
  const parts = [];
  if (effect.money) parts.push(money(effect.money));
  if (effect.days) parts.push(`${effect.days > 0 ? "+" : "−"}${Math.abs(effect.days)} Tag${Math.abs(effect.days) === 1 ? "" : "e"}`);
  return (
    <div className={`ep-effect ${effect.money < 0 || effect.days > 0 ? "cost" : "gain"}`}>
      <b>{parts.join(" · ")}</b>
      {note && <span>{note}</span>}
    </div>
  );
}

/** A node already played, as it stays in the scroll. */
function Past({ entry }) {
  const { node } = entry;
  if (node.say) return <p className="ep-say">{node.say}</p>;
  if (node.who) return <Line node={node} />;
  if (node.item) return <ItemDoc item={ITEMS[node.item]} />;
  if (node.recall) return <Recall n={node.recall.n} />;
  if (node.effect) return <EffectChip effect={node.effect} note={node.note} />;
  if (node.ask)
    return (
      <div className={`ep-asked ${entry.ok ? "ok" : "bad"}`}>
        <span className="ep-q">{node.ask.q}</span>
        <b>{node.ask.o[node.ask.a]}</b>
      </div>
    );
  if (node.choose) {
    const o = entry.picked;
    return (
      <>
        <div className={`ep-you ${o.ok === false ? "bad" : ""}`}>
          <span className="story-chip"><T k="journey.you" /></span>
          <span className="story-bubble">
            <span className="story-de">{o.de}</span>
            <span className="story-en">{o.en}</span>
          </span>
        </div>
        {o.ok === false && <p className="ep-why">{o.why}</p>}
        {o.effect && <EffectChip effect={o.effect} note={o.note} />}
      </>
    );
  }
  return null;
}

/** The node being played. */
function Current({ node, t, onNext, onAsk, onChoose, onSend }) {
  const [picked, setPicked] = useState(null);
  const options = useMemo(() => (node.choose ? shuffle(node.choose) : null), [node]);
  const revealRef = useRef(null);
  useEffect(() => {
    if (picked !== null && picked !== undefined) revealRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [picked]);

  if (node.ask) {
    const q = node.ask;
    return (
      <div className="ep-ask">
        <div className="q-label">{q.q}</div>
        <div className="options">
          {q.o.map((o, i) => {
            let cls = "";
            if (picked !== null) cls = i === q.a ? "opt-ok" : i === picked ? "opt-bad" : "opt-dim";
            return (
              <button key={i} className={`option ${cls}`} disabled={picked !== null} onClick={() => (onAsk(i), setPicked(i))}>
                <kbd>{i + 1}</kbd>
                <span>{o}</span>
              </button>
            );
          })}
        </div>
        {picked !== null && (
          <div ref={revealRef} className="ep-reveal">
            {q.x && <p className="muted small">{q.x}</p>}
            <Button size="lg" block onClick={() => onNext({ ok: picked === q.a })}>
              <T k="common.next" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (node.choose) {
    return (
      <div className="ep-choose">
        <div className="q-label"><T k="journey.whatSay" /></div>
        <div className="options">
          {options.map((o, i) => {
            let cls = "";
            if (picked) cls = o === picked ? (o.ok === false ? "opt-bad" : "opt-ok") : "opt-dim";
            return (
              <button key={i} className={`option ${cls}`} disabled={!!picked} onClick={() => setPicked(onChoose(o))}>
                <kbd>{i + 1}</kbd>
                <span lang="de">{o.de}</span>
              </button>
            );
          })}
        </div>
        {picked && (
          <div ref={revealRef} className="ep-reveal">
            {picked.ok === false && <p className="ep-why">{picked.why}</p>}
            <Button size="lg" block onClick={() => onNext({ picked }, picked.go)}>
              <T k="common.next" />
            </Button>
          </div>
        )}
      </div>
    );
  }

  if (node.postcard) return <PostcardWriter slots={node.postcard.slots} onSend={onSend} t={t} />;

  return (
    <>
      <Past entry={{ node }} />
      <Button size="lg" block className="ep-next" onClick={() => onNext()} autoFocus>
        <T k="common.next" />
      </Button>
    </>
  );
}

/** Write the city's postcard one line at a time; a wrong line explains itself and has to be fixed. */
function PostcardWriter({ slots, onSend }) {
  const [lines, setLines] = useState([]);
  const [wrong, setWrong] = useState(null);
  const i = lines.length;
  const slot = slots[i];
  const order = useMemo(() => (slot ? shuffle(slot.o.map((o, k) => k)) : []), [i]);
  const city = useStore((s) => s.journey.city);

  function pick(k) {
    if (slot.a !== undefined && k !== slot.a) {
      setWrong(k);
      play("wrong");
      return;
    }
    play("tap");
    setWrong(null);
    setLines([...lines, slot.o[k]]);
  }

  return (
    <div className="ep-postcard">
      <div className="q-label"><T k="journey.writeCard" /></div>
      <PostcardBack city={city} lines={lines} pending={slots.length - lines.length} />
      {slot ? (
        <>
          <p className="muted small"><T k="journey.pickLine" vars={{ n: i + 1, total: slots.length }} /></p>
          <div className="options">
            {order.map((k, n) => (
              <button key={k} className={`option ${wrong === k ? "opt-bad" : ""}`} onClick={() => pick(k)}>
                <kbd>{n + 1}</kbd>
                <span lang="de">{slot.o[k]}</span>
              </button>
            ))}
          </div>
          {wrong !== null && <p className="ep-why">{slot.x}</p>}
        </>
      ) : (
        <Button size="lg" block onClick={() => onSend(lines)}>
          <T k="journey.send" />
        </Button>
      )}
    </div>
  );
}

// ── Passport, album, suitcase ───────────────────────────────────────
function Passport({ onBack }) {
  const j = useStore((s) => s.journey);
  const weeks = Object.keys(useStore((s) => s.weeks) || {}).sort();
  const pages = Object.keys(COUNTRIES)
    .map((c) => ({ c, stamps: j.stamps.filter((s) => CITIES[s.city].country === c) }))
    .filter((p) => p.stamps.length);
  return (
    <div className="lesson journey">
      <Header title={<T k="journey.passport" />} onBack={onBack} />
      <div className="page">
        {pages.map((p) => (
          <section key={p.c} className="jr-pass-page">
            <h3 className="eyebrow">{COUNTRIES[p.c].de}</h3>
            <div className="jr-stamps">
              {p.stamps.map((s) => (
                <InkStamp key={s.city} city={s.city} day={s.day} />
              ))}
            </div>
          </section>
        ))}
        {weeks.length > 0 && (
          <section className="jr-pass-page jr-pass-back">
            <h3 className="eyebrow"><T k="week.stamp" /></h3>
            <div className="jr-stamps">
              {weeks.map((w) => (
                <RareStamp key={w} week={w} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function Album({ onBack }) {
  const j = useStore((s) => s.journey);
  return (
    <div className="lesson journey">
      <Header title={<T k="journey.album" />} onBack={onBack} />
      <div className="page jr-album">
        {Object.keys(EPISODES).map((city) => {
          const pc = j.postcards[city];
          return pc ? (
            <div key={city} className="jr-card-pair">
              <PostcardFront city={city} />
              <PostcardBack city={city} lines={pc.lines} day={pc.day} />
            </div>
          ) : (
            <div key={city} className="jr-gap">
              <span>{CITIES[city].de}</span>
              <small><T k="journey.gap" /></small>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Suitcase({ onBack }) {
  const j = useStore((s) => s.journey);
  const [open, setOpen] = useState(null);
  return (
    <div className="lesson journey">
      <Header title={<T k="journey.suitcase" />} onBack={onBack} />
      <div className="page">
        {j.items.length === 0 && <p className="muted"><T k="journey.emptySuitcase" /></p>}
        <div className="jr-items">
          {j.items.map((id) => (
            <button key={id} className="jr-item card" onClick={() => (pickUp(), setOpen(id), setState((s) => void dayOf(s).rereads++))}>
              <b>{ITEMS[id].title}</b>
              <small className="muted">{ITEMS[id].lines[0].de}</small>
            </button>
          ))}
        </div>
      </div>
      <Sheet open={!!open} onClose={() => setOpen(null)} title={open ? ITEMS[open].title : ""}>
        {open && <ItemDoc item={ITEMS[open]} />}
      </Sheet>
    </div>
  );
}
