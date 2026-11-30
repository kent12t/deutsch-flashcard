import React, { useState } from "react";
import { useApp } from "../App";
import { Button, Icon, Rich } from "../components/ui";
import HowItWorks from "../components/HowItWorks";
import { T, useT } from "../lib/i18n";
import { setState, getState } from "../lib/store";
import { UNITS } from "../data/curriculum";
import { unitProgress, pickNextUnit, nextStep } from "./Home";

const STARTS = [
  { id: "new", icon: "🌱", title: "ob.startNew", sub: "ob.startNewSub", level: "A1" },
  { id: "some", icon: "🧭", title: "ob.startSome", sub: "ob.startSomeSub", level: "A2" },
  { id: "class", icon: "🎓", title: "ob.startClass", sub: "ob.startClassSub", level: "A1" },
];
const STEPS = 4;
const LAST = STEPS - 1;
const GOALS = [
  { xp: 20, title: "ob.goalCasual", sub: "ob.goalCasualSub" },
  { xp: 50, title: "ob.goalRegular", sub: "ob.goalRegularSub" },
  { xp: 100, title: "ob.goalSerious", sub: "ob.goalSeriousSub" },
];

export default function Onboarding() {
  const app = useApp();
  const t = useT();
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
      <div className="ob-dots" aria-label={t("ob.stepOf", { a: step + 1, b: STEPS })}>
        {Array.from({ length: STEPS }, (_, i) => i).map((i) => (
          <span key={i} className={i <= step ? "on" : ""} />
        ))}
      </div>

      <div className={`ob-body ${step === 1 ? "ob-scroll" : ""}`} key={step}>
        {step === 0 && (
          <>
            <div className="ob-art" aria-hidden>
              🚆
            </div>
            <h1>Willkommen!</h1>
            <p className="ob-gloss">= Welcome!</p>
            <p className="muted"><T k="ob.welcomeText" /></p>
            <div className="ob-options">
              {STARTS.map((o) => (
                <button key={o.id} className={`ob-option ${start.id === o.id ? "on" : ""}`} onClick={() => setStart(o)} aria-pressed={start.id === o.id}>
                  <span className="ob-opt-icon">{o.icon}</span>
                  <span>
                    <b><T k={o.title} /></b>
                    <small><T k={o.sub} /></small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h1><T k="ob.howTitle" /></h1>
            <p className="muted"><T k="ob.howText" /></p>
            <HowItWorks level={start.level} />
          </>
        )}
        {step === 2 && (
          <>
            <div className="ob-art" aria-hidden>
              🎯
            </div>
            <h1><T k="ob.goalTitle" /></h1>
            <p className="muted"><T k="ob.goalText" /></p>
            <div className="ob-options">
              {GOALS.map((o) => (
                <button key={o.xp} className={`ob-option ${goal === o.xp ? "on" : ""}`} onClick={() => setGoal(o.xp)} aria-pressed={goal === o.xp}>
                  <span className="ob-opt-icon ob-xp">{o.xp}</span>
                  <span>
                    <b><T k={o.title} /></b>
                    <small><T k={o.sub} /></small>
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className="ob-art" aria-hidden>
              🚉
            </div>
            <h1>Los geht&apos;s!</h1>
            <p className="ob-gloss">= Let&apos;s go!</p>
            <p className="muted">
              <T k={start.level === "A2" ? "ob.journeyA2" : "ob.journeyA1"} vars={{ xp: goal }} />
            </p>
            {start.id === "class" && (
              <p className="ob-note">
                <Rich text={t("ob.classTip")} />
              </p>
            )}
          </>
        )}
      </div>

      <div className="ob-actions">
        {step < LAST ? (
          <Button size="lg" onClick={() => setStep(step + 1)}>
            <T k="common.next" /> <Icon name="chevron" size={18} />
          </Button>
        ) : (
          <>
            <Button size="lg" onClick={() => finish(false)}>
              <T k="home.startLearning" />
            </Button>
            {start.id === "class" && (
              <Button size="lg" variant="secondary" onClick={() => finish(true)}>
                <T k="ob.importFirst" />
              </Button>
            )}
          </>
        )}
        {step > 0 && (
          <Button variant="ghost" onClick={() => setStep(step - 1)}>
            <T k="common.back" />
          </Button>
        )}
      </div>
    </div>
  );
}
