import React, { useState } from "react";
import { useApp } from "../App";
import { Button, Icon } from "../components/ui";
import { setState, getState } from "../lib/store";
import { UNITS } from "../data/curriculum";
import { unitProgress, pickNextUnit, nextStep } from "./Home";

const STARTS = [
  { id: "new", icon: "🌱", title: "New to German", sub: "Start at the very beginning (A1)", level: "A1" },
  { id: "some", icon: "🧭", title: "I know some German", sub: "Jump in at A2. Earlier units stay open.", level: "A2" },
  { id: "class", icon: "🎓", title: "I'm in a German class", sub: "Start at A1 and import your class list", level: "A1" },
];
const GOALS = [
  { xp: 20, title: "Casual", sub: "About 5 minutes a day" },
  { xp: 50, title: "Regular", sub: "About 10 minutes a day" },
  { xp: 100, title: "Serious", sub: "About 20 minutes a day" },
];

export default function Onboarding() {
  const app = useApp();
  const [step, setStep] = useState(0);
  const [start, setStart] = useState(STARTS[0]);
  const [goal, setGoal] = useState(50);

  function finish(toWords) {
    setState((d) => {
      d.onboarded = true;
      d.goal = goal;
      d.startLevel = start.level;
    });
    if (toWords) return app.setTab("words");
    const s = getState();
    const byUnit = Object.fromEntries(UNITS.map((u) => [u.id, unitProgress(u, app.words, s.words, s.grammar, s.stories)]));
    const unit = pickNextUnit(byUnit, s.startLevel);
    nextStep(unit, byUnit[unit.id], s, app.words, app).run();
  }

  return (
    <div className="ob">
      <div className="ob-dots" aria-label={`Step ${step + 1} of 3`}>
        {[0, 1, 2].map((i) => (
          <span key={i} className={i <= step ? "on" : ""} />
        ))}
      </div>

      <div className="ob-body" key={step}>
        {step === 0 && (
          <>
            <div className="ob-art" aria-hidden>
              🚆
            </div>
            <h1>Willkommen!</h1>
            <p className="muted">Learn German word by word, then talk to people. Where are you starting from?</p>
            <div className="ob-options">
              {STARTS.map((o) => (
                <button key={o.id} className={`ob-option ${start.id === o.id ? "on" : ""}`} onClick={() => setStart(o)} aria-pressed={start.id === o.id}>
                  <span className="ob-opt-icon">{o.icon}</span>
                  <span>
                    <b>{o.title}</b>
                    <small>{o.sub}</small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="ob-art" aria-hidden>
              🎯
            </div>
            <h1>Pick a daily goal</h1>
            <p className="muted">You earn XP for every correct answer. You can change this any time.</p>
            <div className="ob-options">
              {GOALS.map((o) => (
                <button key={o.xp} className={`ob-option ${goal === o.xp ? "on" : ""}`} onClick={() => setGoal(o.xp)} aria-pressed={goal === o.xp}>
                  <span className="ob-opt-icon ob-xp">{o.xp}</span>
                  <span>
                    <b>{o.title}</b>
                    <small>{o.sub}</small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 2 && (
          <>
            <div className="ob-art" aria-hidden>
              🚉
            </div>
            <h1>Los geht&apos;s!</h1>
            <p className="muted">
              {start.level === "A2" ? "Your journey starts in Wien (A2)." : "Your journey starts in Berlin (A1)."} Goal: {goal} XP a day.
            </p>
            {start.id === "class" && (
              <p className="ob-note">
                Tip: open the <b>Wörter</b> tab and choose <b>Import your class list</b> to practise your own words.
              </p>
            )}
          </>
        )}
      </div>

      <div className="ob-actions">
        {step < 2 ? (
          <Button size="lg" onClick={() => setStep(step + 1)}>
            Next <Icon name="chevron" size={18} />
          </Button>
        ) : (
          <>
            <Button size="lg" onClick={() => finish(false)}>
              Start learning
            </Button>
            {start.id === "class" && (
              <Button size="lg" variant="secondary" onClick={() => finish(true)}>
                Import class list first
              </Button>
            )}
          </>
        )}
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
      </div>
    </div>
  );
}
