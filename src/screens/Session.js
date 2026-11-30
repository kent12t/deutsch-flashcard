import React, { useEffect, useMemo, useRef, useState } from "react";
import { Bar, Button, Icon, Rich, Speaker, ArticleTag, UmlautBar } from "../components/ui";
import { check, sentenceKey } from "../lib/answer";
import { play, speak, confetti, ambience } from "../lib/fx";
import { setState, addXP, recordWord, dayOf, getState, useStore, today, toast } from "../lib/store";
import { entryFor, logMistake } from "../lib/mistakes";
import { listenOnce, gradeSpeech, snoozeSpeaking, disableSpeakingForSession } from "../lib/speech";
import { wordQuestion } from "../lib/questions";
import { displayDe, TYPE_LABEL } from "../lib/words";
import { genderHint } from "../lib/gender";
import { T, useT } from "../lib/i18n";

const ARTICLES = ["der", "die", "das"];

export default function Session({ title, questions, onExit, mode = "words", grammarId, onFinish, ride = false }) {
  const [queue, setQueue] = useState(questions);
  const [idx, setIdx] = useState(0);
  const [phase, setPhase] = useState("answer"); // answer | feedback | done
  const [result, setResult] = useState(null);
  const [combo, setCombo] = useState(0);
  const [burst, setBurst] = useState(null);
  const run = useRef({ xp: 0, correct: 0, answered: 0, maxCombo: 0, mistakes: [], retried: new Set(), start: Date.now() });
  const autoSpeak = useStore((s) => s.settings.autoSpeak);

  // a train ride has the rumble of the rails under it; leaving the session (quit or finish) ends it
  useEffect(() => {
    if (!ride) return;
    ambience("train");
    return () => ambience(null);
  }, [ride]);

  const q = queue[idx];
  const graded = queue.filter((x) => x.kind !== "intro").length;
  const progress = phase === "done" ? 1 : queue.slice(0, idx).filter((x) => x.kind !== "intro").length / Math.max(1, graded);

  function grade(ok, info = {}) {
    if (phase !== "answer") return;
    const r = run.current;
    const firstTry = !q.retry;
    const newCombo = ok ? combo + 1 : 0;
    let gained = 0;
    if (ok) {
      gained = Math.round((q.xp || 10) * (info.typo ? 0.5 : 1) * (firstTry ? 1 : 0.5)) + (newCombo >= 10 ? 4 : newCombo >= 5 ? 2 : 0);
      play(newCombo > 0 && newCombo % 5 === 0 ? "combo" : "correct");
      if (newCombo === 5 || newCombo === 10 || (newCombo > 10 && newCombo % 10 === 0)) {
        const id = Date.now();
        setBurst({ n: newCombo, id });
        confetti(newCombo >= 10 ? 90 : 45);
        setTimeout(() => setBurst((b) => (b && b.id === id ? null : b)), 1400);
      }
    } else play("wrong");
    if (firstTry) {
      r.answered++;
      if (ok) r.correct++;
    }
    if (!ok) {
      if (!r.retried.has(idx) && !q.retry) {
        r.retried.add(idx);
        setQueue((qq) => [...qq, { ...q, retry: true }]);
      }
      if (!q.retry) r.mistakes.push({ q, given: info.given });
    }
    r.xp += gained;
    r.maxCombo = Math.max(r.maxCombo, newCombo);
    setCombo(newCombo);
    setState((s) => {
      addXP(s, gained);
      const d = dayOf(s);
      d.answered++;
      if (ok) d.correct++;
      d.maxCombo = Math.max(d.maxCombo, newCombo);
      s.stats.answered++;
      if (ok) s.stats.correct++;
      s.stats.maxCombo = Math.max(s.stats.maxCombo, newCombo);
      if (q.key && firstTry) {
        recordWord(s, q.key, ok, { soft: q.kind === "mc" || q.kind === "article" || !!info.soft, note: !!info.typo });
        if (mode === "review") d.reviews++;
      }
      if (!ok && firstTry && !info.skipped) logMistake(s, entryFor(q, info.given));
    });
    if (q.speakText && (q.word || q.listen) && autoSpeak) speak(q.speakText);
    setResult({ ok, gained, ...info });
    setPhase("feedback");
  }

  /** Swap a speaking question for the same word as a typed question. */
  function skipSpeaking() {
    const t = wordQuestion(q.word, "type", []);
    setQueue((qq) => qq.map((x, i) => (i === idx ? { ...t, retry: q.retry } : x)));
  }

  function next() {
    if (idx + 1 >= queue.length) return finish();
    setIdx(idx + 1);
    setResult(null);
    setPhase("answer");
  }

  function finish() {
    const r = run.current;
    const perfect = r.answered >= 5 && r.correct === r.answered;
    const pct = r.answered ? r.correct / r.answered : 1;
    setState((s) => {
      s.stats.sessions++;
      const d = dayOf(s);
      if (perfect) {
        s.stats.perfect++;
        d.perfect++;
        addXP(s, 10);
      }
      if (mode === "grammar" && grammarId) {
        const g = (s.grammar[grammarId] = s.grammar[grammarId] || { best: 0, done: false, attempts: 0 });
        g.attempts++;
        g.best = Math.max(g.best, pct);
        if (pct >= 0.7) g.done = true;
        d.grammar++;
      }
    });
    if (perfect) r.xp += 10;
    play("finish");
    if (pct >= 0.8) confetti();
    setPhase("done");
    onFinish?.({ pct, xp: r.xp, correct: r.correct, answered: r.answered });
  }

  // Enter to continue
  useEffect(() => {
    if (phase !== "feedback" && phase !== "answer") return;
    const onKey = (e) => {
      if (phase === "feedback" && e.key === "Enter") {
        e.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (!queue.length)
    return (
      <div className="session">
        <SessionTop onExit={onExit} progress={0} combo={0} title={title} />
        <div className="session-empty">
          <div className="big-emoji">🎉</div>
          <h2><T k="session.emptyTitle" /></h2>
          <p className="muted"><T k="session.emptyText" /></p>
          <Button onClick={onExit}><T k="common.back" /></Button>
        </div>
      </div>
    );

  if (phase === "done") return <Summary run={run.current} title={title} onExit={onExit} mode={mode} />;

  return (
    <div className="session">
      <SessionTop onExit={onExit} progress={progress} combo={combo} title={title} />
      {burst && (
        <div className="combo-burst" key={burst.id} role="status">
          <span>×{burst.n}</span> <T k="session.comboBurst" />
        </div>
      )}
      <div className={`session-body ${phase === "feedback" ? "has-fb" : ""}`} key={idx}>
        {q.retry && <div className="retry-tag">↺ <T k="session.retry" /></div>}
        {q.kind === "intro" && <Intro q={q} onNext={next} autoSpeak={autoSpeak} />}
        {q.kind === "mc" && <Choice q={q} onAnswer={grade} phase={phase} autoSpeak={autoSpeak} />}
        {q.kind === "article" && <ArticleQ q={q} onAnswer={grade} phase={phase} />}
        {q.kind === "type" && <TypeQ q={q} onAnswer={grade} phase={phase} />}
        {q.kind === "speak" && <SpeakQ q={q} onAnswer={grade} onSkip={skipSpeaking} phase={phase} />}
        {q.kind === "order" && <OrderQ q={q} onAnswer={grade} phase={phase} />}
        {phase === "answer" && <KeyHints kind={q.kind} n={q.options?.length} />}
      </div>
      {phase === "feedback" && <Feedback q={q} result={result} onNext={next} />}
    </div>
  );
}

function KeyHints({ kind, n }) {
  const keys =
    kind === "mc" ? [[`1–${n || 4}`, "session.keyChoose"]] :
    kind === "article" ? [["D E S", "session.keyOr"], ["1 2 3", "session.keyChoose"]] :
    kind === "type" ? [["Enter", "session.keyCheck"]] :
    kind === "order" ? [["Enter", "session.keyCheck"], ["⌫", "session.keyUndo"]] :
    kind === "intro" ? [["Enter", "session.keyGotIt"]] : [];
  if (!keys.length) return null;
  return (
    <div className="key-hints" aria-hidden="true">
      {keys.map(([k, l]) => (
        <span key={k}>
          <kbd>{k}</kbd> <T k={l} />
        </span>
      ))}
    </div>
  );
}

function SessionTop({ onExit, progress, combo, title }) {
  const t = useT();
  return (
    <div className="session-top">
      <button className="icon-btn" onClick={onExit} aria-label={t("session.quit")}>
        <Icon name="x" />
      </button>
      <div className="session-progress" title={title}>
        <Bar value={progress} color="var(--ok)" />
      </div>
      <div className={`combo ${combo >= 3 ? "on" : ""} ${combo >= 10 ? "hot" : ""}`} aria-label={t("session.combo", { n: combo })}>
        🔥<b>{combo}</b>
      </div>
    </div>
  );
}

function WordHead({ word }) {
  return (
    <div className="word-meta">
      <span className={`chip chip-${word.type}`}>{TYPE_LABEL[word.type]}{word.vt === "2" ? " · Vokalwechsel" : word.vt === "3" ? " · unregelmäßig" : ""}</span>
      {word.src === "class" && <span className="chip"><T k="common.quiz" vars={{ n: word.quiz }} /></span>}
      {word.src === "custom" && <span className="chip"><T k="session.mine" /></span>}
    </div>
  );
}

function Intro({ q, onNext, autoSpeak }) {
  const w = q.word;
  useEffect(() => {
    if (autoSpeak) speak(displayDe(w));
  }, []);
  useEffect(() => {
    const k = (e) => e.key === "Enter" && onNext();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  return (
    <div className="q">
      <div className="q-label new-label"><T k="session.newWord" /></div>
      <div className={`intro-card ${w.art ? "g-" + w.art : ""}`}>
        <WordHead word={w} />
        <div className="intro-de">
          <ArticleTag art={w.art} /> {w.de}
          <Speaker text={displayDe(w)} size={24} />
        </div>
        {w.pl && w.pl !== w.de && <div className="intro-pl"><T k="session.pluralLine" vars={{ pl: w.pl }} /></div>}
        {w.pl && w.pl === w.de && <div className="intro-pl"><T k="session.pluralSame" vars={{ pl: w.pl }} /></div>}
        <div className="intro-en">{w.en}</div>
        <ExampleSentence sentence={w.sentences?.[0]} />
        {w.art && <GenderHint word={w} />}
      </div>
      <div className="q-actions">
        <Button size="lg" block onClick={onNext}><T k="session.gotIt" /></Button>
      </div>
    </div>
  );
}

function GenderHint({ word }) {
  const h = genderHint(word);
  if (!h) return null;
  return <div className="hint">💡 {h.text}</div>;
}

function ExampleSentence({ sentence }) {
  if (!sentence) return null;
  return (
    <div className="ex-sentence">
      <div className="ex-de">
        {sentence[0]}
        <Speaker text={sentence[0]} size={18} />
      </div>
      <div className="ex-en">{sentence[1]}</div>
    </div>
  );
}

function Choice({ q, onAnswer, phase, autoSpeak }) {
  const t = useT();
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    if (q.speakPrompt && autoSpeak) speak(q.prompt);
    if (q.listen) setTimeout(() => speak(q.speakText), 250);
  }, []);
  useEffect(() => {
    const k = (e) => {
      const n = parseInt(e.key, 10);
      if (phase === "answer" && n >= 1 && n <= q.options.length) choose(n - 1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  function choose(i) {
    if (phase !== "answer") return;
    setPicked(i);
    onAnswer(i === q.answer, { given: q.options[i] });
  }
  return (
    <div className={`q ${q.speakPrompt && q.word?.art ? `q-edge g-${q.word.art}` : ""}`}>
      <div className="q-label">{q.lk ? <T k={q.lk} /> : q.label}</div>
      {q.word && !q.listen && <WordHead word={q.word} />}
      {q.listen ? (
        <div className="listen-row">
          <button type="button" className="listen-btn" onClick={() => speak(q.speakText)} aria-label={t("session.playAgain")}>
            <Icon name="volume" size={40} />
          </button>
          <button type="button" className="listen-btn slow" onClick={() => speak(q.speakText, 0.55)} aria-label={t("session.playSlow")}>
            🐢
          </button>
        </div>
      ) : (
        <div className={`q-prompt ${q.gap ? "q-sentence" : ""}`}>
          <GapText text={q.prompt} />
          {q.speakPrompt && <Speaker text={q.prompt} />}
        </div>
      )}
      <div className="options">
        {q.options.map((o, i) => {
          let cls = "";
          if (phase === "feedback") {
            if (i === q.answer) cls = "opt-ok";
            else if (i === picked) cls = "opt-bad";
            else cls = "opt-dim";
          }
          return (
            <button key={i} className={`option ${cls}`} onClick={() => choose(i)} disabled={phase !== "answer"}>
              <kbd>{i + 1}</kbd>
              <span>{o}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function GapText({ text }) {
  const parts = String(text).split("___");
  return (
    <span>
      {parts.map((p, i) => (
        <React.Fragment key={i}>
          {p}
          {i < parts.length - 1 && <span className="gap">&nbsp;</span>}
        </React.Fragment>
      ))}
    </span>
  );
}

function ArticleQ({ q, onAnswer, phase }) {
  const [picked, setPicked] = useState(null);
  useEffect(() => {
    const k = (e) => {
      if (phase !== "answer" || e.metaKey || e.ctrlKey || e.altKey) return;
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= 3) choose(ARTICLES[n - 1]);
      else {
        const i = ["d", "e", "s"].indexOf(e.key.toLowerCase());
        if (i >= 0) choose(ARTICLES[i]);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  function choose(a) {
    if (phase !== "answer") return;
    setPicked(a);
    onAnswer(a === q.answer, { given: a });
  }
  return (
    <div className="q">
      <div className="q-label">{q.lk ? <T k={q.lk} /> : q.label}</div>
      <div className="q-prompt">
        <span className="gap gap-art">{phase === "feedback" ? q.answer : "?"}</span> {q.prompt}
      </div>
      <div className="q-sub">{q.sub}</div>
      <div className="article-row">
        {ARTICLES.map((a, i) => (
          <button key={a} className={`art-btn art-btn-${a} ${phase === "feedback" ? (a === q.answer ? "opt-ok" : a === picked ? "opt-bad" : "opt-dim") : ""}`} onClick={() => choose(a)} disabled={phase !== "answer"}>
            <kbd>{i + 1}</kbd>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

function TypeQ({ q, onAnswer, phase }) {
  const t = useT();
  const [text, setText] = useState("");
  const [plural, setPlural] = useState("");
  const [art, setArt] = useState(null);
  const ref = useRef(null);
  const plRef = useRef(null);
  const [focusPl, setFocusPl] = useState(false);

  useEffect(() => {
    if (q.listen) setTimeout(() => speak(q.speakText), 250);
    setTimeout(() => ref.current?.focus(), 50);
  }, []);

  function submit(e) {
    e?.preventDefault();
    if (phase !== "answer" || !text.trim()) return;
    let input = text.trim();
    let chosenArt = art;
    const m = input.match(/^(der|die|das)\s+(.+)$/i);
    if (q.needArticle && m) {
      chosenArt = m[1].toLowerCase();
      input = m[2];
    }
    const res = check(input, q.answer, { caseNote: q.word?.type === "noun" ? t("session.nounCaps") : undefined });
    let ok = res.ok;
    const notes = [];
    if (res.note) notes.push(res.note);
    if (q.needArticle && chosenArt !== q.needArticle) {
      ok = false;
      notes.unshift(chosenArt ? t("session.wrongArticle", { art: q.needArticle, answer: q.answer }) : t("session.noArticle", { art: q.needArticle }));
    }
    if (q.needPlural) {
      const pr = check(plural.replace(/^die\s+/i, ""), q.needPlural, { typos: false });
      if (!pr.ok) {
        ok = false;
        notes.push(t("session.pluralNote", { pl: q.needPlural }));
      }
    }
    onAnswer(ok, { given: (chosenArt ? chosenArt + " " : "") + input, note: notes.join(" · "), typo: res.typo });
  }

  return (
    <form className="q" onSubmit={submit}>
      <div className="q-label">{q.lk ? <T k={q.lk} /> : q.label}</div>
      {q.word && !q.listen && <WordHead word={q.word} />}
      {q.listen ? (
        <div className="listen-row">
          <button type="button" className="listen-btn" onClick={() => speak(q.speakText)} aria-label={t("session.playAgain")}>
            <Icon name="volume" size={40} />
          </button>
          <button type="button" className="listen-btn slow" onClick={() => speak(q.speakText, 0.55)} aria-label={t("session.playSlow")}>
            🐢
          </button>
        </div>
      ) : (
        <div className={`q-prompt ${q.gap ? "q-sentence" : ""}`}>
          {q.prefix && <span className="muted">{q.prefix} </span>}
          <GapText text={q.prompt} />
        </div>
      )}
      {q.sub && !q.listen && <div className="q-sub">{q.sub}</div>}

      {q.needArticle && (
        <div className="article-row small">
          {ARTICLES.map((a) => (
            <button type="button" key={a} className={`art-btn art-btn-${a} ${art === a ? "selected" : ""}`} onClick={() => setArt(a)} disabled={phase !== "answer"}>
              {a}
            </button>
          ))}
        </div>
      )}

      <input
        ref={ref}
        className="answer-input"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onFocus={() => setFocusPl(false)}
        placeholder={q.listen ? t("session.placeHear") : q.gap ? t("session.placeGap") : t("session.placeDe")}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck="false"
        disabled={phase !== "answer"}
        lang="de"
      />
      {q.needPlural && (
        <input
          ref={plRef}
          className="answer-input"
          value={plural}
          onFocus={() => setFocusPl(true)}
          onChange={(e) => setPlural(e.target.value)}
          placeholder={t("session.placePlural")}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          disabled={phase !== "answer"}
          lang="de"
        />
      )}
      {phase === "answer" && <UmlautBar inputRef={focusPl ? plRef : ref} onInsert={(v) => (focusPl ? setPlural(v) : setText(v))} />}
      {phase === "answer" && (
        <div className="q-actions">
          <Button type="button" variant="ghost" onClick={() => onAnswer(false, { given: "", skipped: true })}>
            <T k="session.dontKnow" />
          </Button>
          <Button type="submit" size="lg" disabled={!text.trim()}>
            <T k="common.check" />
          </Button>
        </div>
      )}
    </form>
  );
}

const SPEAK_ERRORS = {
  "no-speech": "session.errNoSpeech",
  "no-mic": "session.errNoMic",
  network: "session.errNetwork",
  timeout: "session.errTimeout",
  aborted: "session.errAborted",
  error: "session.errGeneric",
};

function SpeakQ({ q, onAnswer, onSkip, phase }) {
  const t = useT();
  const [state, setStateUi] = useState("idle"); // idle | listening | processing
  const [heard, setHeard] = useState(null);
  const [tries, setTries] = useState(0);
  const [error, setError] = useState(null);
  const [miss, setMiss] = useState(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  async function listen() {
    if (state !== "idle" || phase !== "answer") return;
    setError(null);
    setMiss(false);
    setStateUi("listening");
    try {
      const { transcripts } = await listenOnce({ lang: "de-DE", maxAlternatives: 5 });
      if (!alive.current) return;
      setStateUi("processing");
      const res = gradeSpeech(transcripts, q);
      setHeard(res.heard);
      if (res.ok) {
        onAnswer(true, { given: res.heard, note: res.note, typo: res.typo });
      } else {
        setTries((n) => n + 1);
        setMiss(true);
        setStateUi("idle");
      }
    } catch (e) {
      if (!alive.current) return;
      setStateUi("idle");
      if (e.code === "denied") {
        disableSpeakingForSession();
        toast("🎙️", t("session.micBlocked"));
        onSkip();
        return;
      }
      setError(SPEAK_ERRORS[e.code] || SPEAK_ERRORS.error);
    }
  }

  function cantSpeak() {
    snoozeSpeaking(15);
    onSkip();
  }

  const label = t(state === "listening" ? "session.listening" : state === "processing" ? "session.checking" : miss ? "session.tapRetry" : "session.tapSpeak");
  return (
    <div className="q">
      <div className="q-label">{q.lk ? <T k={q.lk} /> : q.label}</div>
      {q.word && q.variant === "say" && <WordHead word={q.word} />}
      <div className={`q-prompt ${q.variant === "read" ? "q-sentence" : ""}`}>
        {q.variant === "read" ? <>“{q.prompt}”</> : q.prompt}
      </div>
      {q.sub && <div className="q-sub">{q.sub}</div>}
      <div className="mic-wrap">
        <button type="button" className={`mic-btn ${state}`} onClick={listen} disabled={state !== "idle" || phase !== "answer"} aria-label={label}>
          <span className="mic-pulse" aria-hidden="true" />
          <span className="mic-icon" aria-hidden="true">{state === "processing" ? "…" : "🎙️"}</span>
        </button>
        <div className="mic-label" aria-live="polite">{label}</div>
      </div>
      {heard && phase === "answer" && (
        <div className="heard">
          <T k="session.heard" /> <b>{heard}</b>
        </div>
      )}
      {error && <div className="heard heard-err"><T k={error} /></div>}
      {phase === "answer" && miss && (
        <div className="q-actions">
          <Button type="button" variant="ghost" onClick={() => onAnswer(true, { given: heard, soft: true })}>
            <T k="session.saidRight" />
          </Button>
          {tries < 2 ? (
            <Button type="button" onClick={listen}>
              <T k="common.tryAgain" />
            </Button>
          ) : (
            <Button type="button" onClick={() => onAnswer(false, { given: heard })}>
              <T k="session.showAnswer" />
            </Button>
          )}
        </div>
      )}
      {phase === "answer" && state === "idle" && (
        <button type="button" className="link-btn" onClick={cantSpeak}>
          <T k="session.cantSpeak" />
        </button>
      )}
    </div>
  );
}

function OrderQ({ q, onAnswer, phase }) {
  const tiles = useMemo(() => q.tiles.map((t, i) => ({ t, i })), [q]);
  const [chosen, setChosen] = useState([]);
  const bank = tiles.filter((x) => !chosen.includes(x.i));
  function submit() {
    if (phase !== "answer" || !chosen.length) return;
    const sentence = chosen.map((i) => tiles[i].t).join(" ");
    const ok = [q.answer, ...q.alt].some((a) => sentenceKey(a) === sentenceKey(sentence));
    onAnswer(ok, { given: sentence });
  }
  useEffect(() => {
    const k = (e) => {
      if (e.key === "Enter" && phase === "answer") submit();
      if (e.key === "Backspace" && phase === "answer") setChosen((c) => c.slice(0, -1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  return (
    <div className="q">
      <div className="q-label">{q.lk ? <T k={q.lk} /> : q.label}</div>
      <div className="q-prompt q-sentence">“{q.prompt}”</div>
      <div className="order-line">
        {chosen.map((i) => (
          <button key={i} className="tile placed" onClick={() => phase === "answer" && (play("tap"), setChosen(chosen.filter((c) => c !== i)))}>
            {tiles[i].t}
          </button>
        ))}
        {!chosen.length && <span className="muted order-hint"><T k="session.orderHint" /></span>}
      </div>
      <div className="order-bank">
        {bank.map((x) => (
          <button key={x.i} className="tile" onClick={() => phase === "answer" && (play("tap"), setChosen([...chosen, x.i]))}>
            {x.t}
          </button>
        ))}
      </div>
      {phase === "answer" && (
        <div className="q-actions">
          <Button variant="ghost" onClick={() => setChosen([])} disabled={!chosen.length}>
            <T k="common.clear" />
          </Button>
          <Button size="lg" onClick={submit} disabled={chosen.length !== tiles.length}>
            <T k="common.check" />
          </Button>
        </div>
      )}
    </div>
  );
}

function correctText(q) {
  if (q.kind === "mc") return q.options[q.answer];
  if (q.kind === "article") return `${q.answer} ${q.prompt}`;
  if (q.kind === "order") return q.answer;
  if (q.word && q.word.type === "noun" && q.needArticle) return `${q.word.art} ${q.word.de}${q.needPlural ? ` · die ${q.word.pl}` : ""}`;
  if (q.prefix) return `${q.prefix} ${q.answer}`;
  return String(q.answer).split("|")[0];
}

const PRAISE_COUNT = 8;

function Feedback({ q, result, onNext }) {
  const praise = useMemo(() => `fb.praise${(Math.random() * PRAISE_COUNT) | 0}`, []);
  const w = q.word;
  const hint = w && (q.kind === "article" || q.needArticle || q.cloze) ? genderHint(w) : null;
  const example = q.sentence || w?.sentences?.[0];
  return (
    <div className={`feedback ${result.ok ? "fb-ok" : "fb-bad"}`} role="status">
      <div className="fb-inner">
        <div className="fb-head">
          <span className="fb-title"><T k={result.ok ? praise : result.skipped ? "fb.skipped" : "fb.wrong"} /></span>
          {result.gained > 0 && <span className="fb-xp"><T k="fb.xp" vars={{ n: result.gained }} /></span>}
        </div>
        {(!result.ok || q.kind === "mc" || q.word) && (
          <div className="fb-answer">
            {!result.ok && <span className="fb-label"><T k="fb.correctAnswer" /></span>}
            <span className="fb-correct">
              {correctText(q)}
              {w && (!q.sentence || q.kind === "order") && <Speaker text={q.speakText} size={18} />}
            </span>
            {w && <span className="fb-en">{w.en}</span>}
          </div>
        )}
        {result.note && (
          <div className="fb-note">
            <Rich text={result.note} />
          </div>
        )}
        {w && q.kind !== "order" && <ExampleSentence sentence={example} />}
        {hint && <div className="fb-note">💡 {hint.text}</div>}
        {q.explain && (
          <div className="fb-note">
            💡 <Rich text={q.explain} />
          </div>
        )}
        <Button variant={result.ok ? "ok" : "bad"} size="lg" block onClick={onNext}>
          <T k="fb.next" />
        </Button>
      </div>
    </div>
  );
}

function Summary({ run, title, onExit, mode }) {
  const pct = run.answered ? Math.round((run.correct / run.answered) * 100) : 100;
  const secs = Math.round((Date.now() - run.start) / 1000);
  const s = getState();
  const headline = pct === 100 ? "summary.flawless" : pct >= 80 ? "summary.excellent" : pct >= 60 ? "summary.good" : "summary.more";
  return (
    <div className="session summary">
      <div className="summary-body">
        <div className="big-emoji pop">{pct >= 80 ? "🏆" : pct >= 60 ? "💪" : "🌱"}</div>
        <h2><T k={headline} /></h2>
        <p className="muted">{title}</p>
        <div className="summary-stats">
          <div className="stat-tile gold">
            <span>XP</span>
            <b>+{run.xp}</b>
          </div>
          <div className={`stat-tile ${pct >= 80 ? "green" : pct >= 60 ? "blue" : "red"}`}>
            <span><T k="summary.accuracy" /></span>
            <b>{pct}%</b>
          </div>
          <div className="stat-tile orange">
            <span><T k="summary.bestCombo" /></span>
            <b>{run.maxCombo}</b>
          </div>
          <div className="stat-tile">
            <span><T k="summary.time" /></span>
            <b>{Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</b>
          </div>
        </div>
        {mode === "grammar" && pct < 70 && <p className="muted"><T k="summary.need70" /></p>}
        {mode === "grammar" && pct >= 70 && <p className="muted"><T k="summary.lessonDone" /></p>}
        {run.mistakes.length > 0 && (
          <div className="mistakes">
            <h3><T k="summary.review" /></h3>
            {run.mistakes.slice(0, 8).map((m, i) => (
              <div key={i} className="mistake">
                <div>
                  <div className="mistake-prompt">{m.q.word ? m.q.word.en : m.q.prompt}</div>
                  {m.given && <div className="mistake-given"><T k="summary.you" vars={{ given: m.given }} /></div>}
                </div>
                <div className="mistake-correct">{m.q.word ? displayDe(m.q.word) : correctText(m.q)}</div>
              </div>
            ))}
          </div>
        )}
        <p className="muted small"><T k="summary.goal" vars={{ a: Math.min(s.days[today()]?.xp || 0, s.goal), b: s.goal }} /></p>
      </div>
      <div className="summary-actions">
        <Button size="lg" block onClick={onExit}>
          <T k="common.continue" />
        </Button>
      </div>
    </div>
  );
}
