import React from "react";
import { Bar } from "./ui";
import { claimWeek } from "../lib/store";
import { play } from "../lib/fx";
import { T } from "../lib/i18n";

/** The Wochenfahrplan: one weekly target, paid out once. Also shown in the journey hub. */
export default function WeekPlan({ week }) {
  return (
    <div className={`quest week ${week.done ? "done" : ""}`}>
      <span className="quest-icon" aria-hidden="true">🗓️</span>
      <div className="quest-body">
        <div className="quest-text"><T k="week.title" /></div>
        <div className="muted small"><T k="week.target" vars={{ n: week.goal }} /></div>
        <Bar value={week.value / week.goal} color={week.done ? "var(--ok)" : "var(--gold)"} thin />
        <div className="muted small"><T k="week.reward" vars={{ n: week.bonus }} /></div>
      </div>
      {week.claimed ? (
        <span className="quest-claimed" title="✓" aria-label="✓">✓</span>
      ) : week.done ? (
        <button className="btn btn-gold btn-sm" onClick={() => (play("combo"), claimWeek())}>
          <T k="week.claim" />
        </button>
      ) : (
        <span className="muted small"><T k="week.progress" vars={{ done: week.value, total: week.goal }} /></span>
      )}
    </div>
  );
}
