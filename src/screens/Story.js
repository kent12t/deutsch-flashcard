import React, { useEffect, useRef, useState } from "react";
import { useApp } from "../App";
import { Button, Header, Icon } from "../components/ui";
import { STORIES } from "../data/stories";
import { UNITS } from "../data/curriculum";
import { play, speak, confetti } from "../lib/fx";
import { setState, getState, addXP, dayOf, useStore } from "../lib/store";
import { T, useT } from "../lib/i18n";

const XP_PER_CORRECT = 5;
const XP_FINISH = 10;

export default function Story({ unitId }) {
  return STORIES[unitId] ? <StoryRun unitId={unitId} /> : null;
}

function StoryRun({ unitId }) {
  const story = STORIES[unitId];
  const unit = UNITS.find((u) => u.id === unitId);
  const { close } = useApp();
  const t = useT();
  const baseRate = useStore((s) => s.settings.rate) || 0.9;
  const autoSpeak = useStore((s) => s.settings.autoSpeak);
  const [phase, setPhase] = useState("dialog"); // dialog | quiz | result
  const [shown, setShown] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(() => new Set());
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState(null);
  const [correct, setCorrect] = useState(0);
  const [reward, setReward] = useState(0);
  const endRef = useRef(null);

  const speakers = [...new Set(story.lines.map((l) => l.who))];
  const rateFor = (who) => baseRate * (speakers.indexOf(who) === 0 ? 1.06 : 0.92);
  const say = (line) => speak(line.de, { rate: rateFor(line.who) });
  const lastLine = shown >= story.lines.length;

  // first line is spoken when the story opens (if auto-speak is on)
  useEffect(() => {
    if (autoSpeak) say(story.lines[0]);
    return () => window.speechSynthesis?.cancel();
  }, []);

  // "Play all": speak each line, then reveal the next one
  useEffect(() => {
    if (!playing) return;
    if (lastLine) {
      setPlaying(false);
      return;
    }
    const line = story.lines[shown - 1];
    const t = setTimeout(() => {
      setShown((n) => n + 1);
      say(story.lines[shown]);
    }, 1400 + line.de.length * 55);
    return () => clearTimeout(t);
  }, [playing, shown]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [shown]);

  function reveal() {
    if (lastLine) return;
    setShown(shown + 1);
    if (autoSpeak) say(story.lines[shown]);
  }
  function playAll() {
    if (playing) return setPlaying(false);
    if (lastLine) {
      setShown(1);
      setOpen(new Set());
    }
    setPlaying(true);
    say(story.lines[lastLine ? 0 : shown - 1]);
  }
  const toggle = (i) =>
    setOpen((o) => {
      const n = new Set(o);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  function startQuiz() {
    setPlaying(false);
    setPhase("quiz");
  }

  function pick(i) {
    if (picked !== null) return;
    const q = story.questions[qi];
    setPicked(i);
    if (i === q.a) {
      setCorrect((c) => c + 1);
      play("correct");
    } else play("wrong");
  }

  function nextQ() {
    if (qi + 1 < story.questions.length) {
      setQi(qi + 1);
      setPicked(null);
      return;
    }
    // Full reward the first time; replays only pay for beating your best (plus a small practice bonus).
    const before = getState().stories?.[unitId];
    const xp = before?.done ? Math.max(0, correct - before.best) * XP_PER_CORRECT + 3 : correct * XP_PER_CORRECT + XP_FINISH;
    setState((s) => {
      const prev = s.stories[unitId] || { done: false, best: 0 };
      s.stories[unitId] = { done: true, best: Math.max(prev.best, correct) };
      addXP(s, xp);
      dayOf(s).stories++;
    });
    setReward(xp);
    play("finish");
    if (correct === story.questions.length) confetti();
    setPhase("result");
  }

  if (phase === "result") {
    const total = story.questions.length;
    return (
      <div className="lesson">
        <Header title={story.title} onBack={close} />
        <div className="story-result">
          <div className="big-emoji pop">{correct === total ? "🎭" : "👏"}</div>
          <h2><T k={correct === total ? "story.bravo" : "story.nice"} /></h2>
          <p className="muted">
            <T k="story.correct" vars={{ c: correct, t: total }} />
          </p>
          <div className="summary-stats">
            <div className="stat-tile gold">
              <span>XP</span>
              <b>+{reward}</b>
            </div>
            <div className={`stat-tile ${correct === total ? "green" : "blue"}`}>
              <span><T k="common.score" /></span>
              <b>
                {correct}/{total}
              </b>
            </div>
          </div>
          <div className="story-result-actions">
            <Button size="lg" block onClick={close}>
              <T k="common.continue" />
            </Button>
            <Button
              variant="secondary"
              block
              onClick={() => {
                setPhase("dialog");
                setShown(1);
                setOpen(new Set());
                setQi(0);
                setPicked(null);
                setCorrect(0);
              }}
            >
              <T k="story.again" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "quiz") {
    const q = story.questions[qi];
    return (
      <div className="lesson">
        <Header title={story.title} onBack={close} right={<span className="muted small">{qi + 1}/{story.questions.length}</span>} />
        <div className="page story-quiz" key={qi}>
          <div className="q-label">{q.q}</div>
          <div className="options">
            {q.o.map((o, i) => {
              let cls = "";
              if (picked !== null) cls = i === q.a ? "opt-ok" : i === picked ? "opt-bad" : "opt-dim";
              return (
                <button key={i} className={`option ${cls}`} onClick={() => pick(i)} disabled={picked !== null}>
                  <kbd>{i + 1}</kbd>
                  <span>{o}</span>
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="story-feedback">
              {q.x && <p className="muted">{q.x}</p>}
              <Button size="lg" block onClick={nextQ}>
                <T k={qi + 1 < story.questions.length ? "common.next" : "story.seeResults"} />
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="lesson story">
      <Header title={story.title} onBack={close} />
      <div className="page story-body">
        <div className="story-intro">
          <span className="lesson-icon">🎭</span>
          <div>
            <div className="eyebrow">{unit ? <T k="story.eyebrow" vars={{ unit: unit.de }} /> : "Dialog"}</div>
            <p className="muted small">{story.setting}</p>
          </div>
        </div>
        <div className="story-lines">
          {story.lines.slice(0, shown).map((l, i) => {
            const side = speakers.indexOf(l.who);
            return (
              <div key={i} className={`story-line side-${side}`}>
                <div className="story-who">
                  <span className="story-chip">{l.who}</span>
                  <button type="button" className="speaker" aria-label={t("ui.listen", { text: l.de })} onClick={() => say(l)}>
                    <Icon name="volume" size={18} />
                  </button>
                </div>
                <button type="button" className="story-bubble" onClick={() => toggle(i)} aria-expanded={open.has(i)}>
                  <span className="story-de">{l.de}</span>
                  {open.has(i) ? <span className="story-en">{l.en}</span> : <span className="story-hint"><T k="story.tapEnglish" /></span>}
                </button>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>
      <div className="story-actions">
        {lastLine ? (
          <Button size="lg" block onClick={startQuiz}>
            <T k="story.questions" vars={{ n: story.questions.length }} />
          </Button>
        ) : (
          <Button size="lg" block onClick={reveal} disabled={playing}>
            <T k="common.next" />
          </Button>
        )}
        <Button variant="secondary" block onClick={playAll}>
          <T k={playing ? "common.stop" : lastLine ? "story.playAgain" : "story.playAll"} />
        </Button>
      </div>
    </div>
  );
}
