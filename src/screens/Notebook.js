// Mistake diary (Notizbuch): your recurring errors, grouped, with a drill. See lib/mistakes.js.
import React, { useMemo } from "react";
import { useApp } from "../App";
import { Bar, Button, Header } from "../components/ui";
import { useStore } from "../lib/store";
import { summarise } from "../lib/mistakes";
import { practiceSession } from "../lib/questions";
import { T, useT } from "../lib/i18n";

const SHOW_WORDS = 20;
const DRILL = 12;

export default function Notebook() {
  const { close, words, startSession } = useApp();
  const t = useT();
  const s = useStore();
  const sum = useMemo(() => summarise(s.mistakes || []), [s.mistakes]);
  const byKey = useMemo(() => new Map(words.map((w) => [w.key, w])), [words]);
  const drillWords = sum.byWord.map((w) => byKey.get(w.key)).filter(Boolean);
  const top = sum.byCat[0]?.n || 1;

  function drill() {
    startSession({
      title: t("notebook.drillTitle"),
      questions: practiceSession(drillWords.slice(0, DRILL * 2), s.words, words, { count: DRILL }),
      back: { type: "notebook" },
    });
  }

  return (
    <div className="lesson">
      <Header title={<T k="notebook.title" />} onBack={close} />
      <div className="page nb-page">
        {sum.total === 0 ? (
          <p className="muted"><T k="notebook.empty" /></p>
        ) : (
          <>
            <section className="card">
              <div className="card-head">
                <h3><T k="notebook.patterns" /></h3>
                <span className="muted small"><T k="notebook.entrySub" vars={{ n: sum.total }} /></span>
              </div>
              <ul className="nb-cats">
                {sum.byCat.map(({ cat, n }) => (
                  <li key={cat}>
                    <span className="nb-cat-name"><T k={`notebook.cat.${cat}`} /></span>
                    <Bar value={n / top} thin color="var(--die)" />
                    <b>{n}</b>
                  </li>
                ))}
              </ul>
            </section>

            {sum.byWord.length > 0 && (
              <section className="card">
                <div className="card-head">
                  <h3><T k="notebook.words" /></h3>
                </div>
                <ul className="nb-words">
                  {sum.byWord.slice(0, SHOW_WORDS).map((w) => (
                    <li key={w.key}>
                      <div>
                        <b lang="de">{w.answer}</b>
                        <span className="muted small"> · {w.prompt}</span>
                      </div>
                      <div className="nb-meta">
                        {w.given && <span className="nb-given" lang="de"><T k="notebook.you" vars={{ given: w.given }} /></span>}
                        <span className="nb-tag"><T k={`notebook.cat.${w.cat}`} /></span>
                        <span className="muted small"><T k="notebook.missed" vars={{ n: w.count }} /></span>
                      </div>
                    </li>
                  ))}
                </ul>
                {drillWords.length > 0 && (
                  <Button size="lg" block onClick={drill}>
                    <T k="notebook.drill" />
                  </Button>
                )}
              </section>
            )}

            {sum.scenes.length > 0 && (
              <section className="card">
                <div className="card-head">
                  <h3><T k="notebook.scenes" /></h3>
                </div>
                <ul className="nb-words">
                  {sum.scenes.slice(0, SHOW_WORDS).map((m) => (
                    <li key={`${m.t}-${m.given}`}>
                      <div>
                        <s className="muted" lang="de">{m.given}</s> → <b lang="de">{m.answer}</b>
                      </div>
                      {m.why && <p className="muted small nb-why">{m.why}</p>}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
