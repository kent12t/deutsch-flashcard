import React, { useMemo, useState } from "react";
import { useApp } from "../App";
import { Button, Icon } from "../components/ui";
import { useStore, isDue } from "../lib/store";
import { practiceSession, wordQuestion, shuffle } from "../lib/questions";
import { canSpeak } from "../lib/fx";
import { deckOf } from "../lib/deckio";
import { useCurrentUnit, nextStep } from "./Home";
import { T, useT } from "../lib/i18n";

const uniq = (ws) => [...new Map(ws.map((w) => [w.key, w])).values()];

export default function Practice() {
  const s = useStore();
  const t = useT();
  const app = useApp();
  const { words, startSession, openGame, setTab } = app;
  const { unit: curUnit, np: curNp } = useCurrentUnit();
  const [quizzes, setQuizzes] = useState(["1", "2", "3", "4"]);
  const [levels, setLevels] = useState(["A1"]);

  const known = useMemo(() => uniq(words.filter((w) => s.words[w.key]?.c > 0)), [words, s.words]);
  const due = useMemo(() => uniq(words.filter((w) => isDue(s.words[w.key]))), [words, s.words]);
  const weak = useMemo(
    () =>
      uniq(words.filter((w) => s.words[w.key]?.w > 0))
        .sort((a, b) => s.words[b.key].w / (s.words[b.key].c + 1) - s.words[a.key].w / (s.words[a.key].c + 1))
        .slice(0, 20),
    [words, s.words]
  );
  const classWords = words.filter((w) => w.src === "class" && quizzes.includes(w.quiz));
  const levelWords = uniq(words.filter((w) => levels.includes(w.level) && w.src !== "custom"));
  const customWords = words.filter((w) => w.src === "custom");
  const customDecks = useMemo(() => [...Map.groupBy(customWords, deckOf).entries()], [customWords]);
  const toggle = (list, set, v) => set(list.includes(v) ? (list.length > 1 ? list.filter((x) => x !== v) : list) : [...list, v]);

  const go = (title, questions, mode) => startSession({ title, questions, mode });

  return (
    <div className="page">
      <h1 className="page-title">Üben</h1>

      {!due.length && !known.length ? (
        <section className="card review-card calm">
          <div>
            <h2><T k="practice.emptyTitle" /></h2>
            <p className="muted small"><T k="practice.emptyText" /></p>
            <button className="pr-empty-link" onClick={() => nextStep(curUnit, curNp, s, words, app).run()}>
              <T k="practice.firstWords" /> <Icon name="chevron" size={16} />
            </button>
          </div>
        </section>
      ) : (
        <section className={`card review-card ${due.length ? "" : "calm"}`}>
          <div>
            <div className="eyebrow"><T k="practice.srs" /></div>
            <h2><T k={due.length ? "practice.dueTitle" : "practice.nothingDue"} vars={{ n: due.length }} /></h2>
            <p className="muted small"><T k={due.length ? "practice.dueText" : "practice.restingText"} /></p>
          </div>
          {due.length > 0 && (
            <Button size="lg" onClick={() => go(t("title.dailyReview"), practiceSession(due, s.words, words, { count: 15 }), "review")}>
              <T k="practice.reviewNow" />
            </Button>
          )}
        </section>
      )}

      <h2 className="section-title"><T k="practice.arcade" /></h2>
      <div className="game-grid">
        <button className="game-card g-blitz" onClick={() => openGame("blitz")}>
          <span className="game-emoji">🌩️</span>
          <b>Artikel-Blitz</b>
          <small><T k="practice.blitzSub" /></small>
          <span className="game-best"><T k="practice.best" vars={{ n: s.games.blitz }} /></span>
        </button>
        <button className="game-card g-match" onClick={() => openGame("match")}>
          <span className="game-emoji">🧩</span>
          <b>Wort-Paare</b>
          <small><T k="practice.matchSub" /></small>
          <span className="game-best"><T k="practice.best" vars={{ n: s.games.match }} /></span>
        </button>
        <button className="game-card g-gym" onClick={() => openGame("gym")}>
          <span className="game-emoji">🏋️</span>
          <b>Verb-Gym</b>
          <small><T k="practice.gymSub" /></small>
          <span className="game-best"><T k="practice.best" vars={{ n: s.games.gym }} /></span>
        </button>
        <button
          className="game-card g-listen"
          disabled={!canSpeak()}
          onClick={() => {
            const pool = known.length >= 6 ? known : levelWords;
            go("Hör-Training", shuffle(pool).slice(0, 10).map((w) => wordQuestion(w, "listen", words)));
          }}
        >
          <span className="game-emoji">🎧</span>
          <b>Hör-Training</b>
          <small><T k={canSpeak() ? "practice.listenSub" : "practice.needsSpeech"} /></small>
          <span className="game-best"><T k="practice.tenWords" /></span>
        </button>
      </div>

      <h2 className="section-title"><T k="practice.focus" /></h2>
      <div className="stack">
        <button className={`action-row card ${weak.length ? "" : "hm-row-static"}`} onClick={() => weak.length && go(t("practice.weak"), practiceSession(weak, s.words, words, { count: 12 }))}>
          <span className="action-icon">🩹</span>
          <span>
            <b><T k="practice.weak" /></b>
            <small><T k={weak.length ? "practice.weakSub" : "practice.weakEmpty"} vars={{ n: weak.length }} /></small>
          </span>
          {weak.length > 0 && <Icon name="chevron" />}
        </button>

        <button className="action-row card" onClick={app.openNotebook}>
          <span className="action-icon">📓</span>
          <span>
            <b><T k="notebook.title" /></b>
            <small><T k={s.mistakes?.length ? "notebook.entrySub" : "notebook.entryEmpty"} vars={{ n: s.mistakes?.length || 0 }} /></small>
          </span>
          <Icon name="chevron" />
        </button>

        <div className="card">
          <div className="card-head">
            <h3>🎲 <T k="practice.mixed" /></h3>
          </div>
          <div className="chips">
            {["A1", "A2", "B1"].map((l) => (
              <button key={l} className={`chip-toggle ${levels.includes(l) ? "on" : ""}`} onClick={() => toggle(levels, setLevels, l)}>
                {l}
              </button>
            ))}
          </div>
          <div className="row-between">
            <span className="muted small"><T k="common.words" vars={{ n: levelWords.length }} /></span>
            <div className="row">
              <Button variant="secondary" onClick={() => go(t("practice.mixedTitle", { levels: levels.join("+") }), practiceSession(levelWords, s.words, words, { count: 12 }))}>
                <T k="practice.quick12" />
              </Button>
              <Button variant="secondary" onClick={() => go(t("practice.examTitle", { levels: levels.join("+") }), practiceSession(levelWords, s.words, words, { count: 15, strict: true }))}>
                <T k="common.examMode" />
              </Button>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>🎓 <T k="practice.classDecks" /></h3>
            <span className="muted small"><T k="practice.classSub" /></span>
          </div>
          <div className="chips">
            {["1", "2", "3", "4"].map((q) => (
              <button key={q} className={`chip-toggle ${quizzes.includes(q) ? "on" : ""}`} onClick={() => toggle(quizzes, setQuizzes, q)}>
                <T k="common.quiz" vars={{ n: q }} />
              </button>
            ))}
          </div>
          <div className="row-between">
            <span className="muted small"><T k="practice.classInfo" vars={{ n: classWords.length }} /></span>
            <Button variant="secondary" onClick={() => go(t("practice.classTitle", { list: quizzes.join(", ") }), practiceSession(classWords, s.words, words, { count: 15, strict: true }))}>
              <T k="common.start" />
            </Button>
          </div>
        </div>

        <div className="card">
          <div className="card-head">
            <h3>✍️ <T k="common.myWords" /></h3>
            <span className="muted small">{customWords.length ? <T k="common.words" vars={{ n: customWords.length }} /> : ""}</span>
          </div>
          {!customDecks.length && (
            <>
              <p className="muted small"><T k="practice.myWordsEmpty" /></p>
              <button className="pr-empty-link" onClick={() => setTab("words")}>
                <T k="practice.openWords" /> <Icon name="chevron" size={16} />
              </button>
            </>
          )}
          {customDecks.map(([name, ws]) => (
            <div key={name} className="row-between deck-practice">
              <span>
                <b>{name}</b> <span className="muted small"><T k="practice.deckWords" vars={{ n: ws.length }} /></span>
              </span>
              <div className="row">
                <Button variant="secondary" size="sm" onClick={() => go(name, practiceSession(ws, s.words, words, { count: 12 }))}>
                  <T k="common.practice" />
                </Button>
                <Button variant="secondary" size="sm" onClick={() => go(t("practice.deckExam", { name }), practiceSession(ws, s.words, words, { count: 15, strict: true }))}>
                  <T k="common.examMode" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
