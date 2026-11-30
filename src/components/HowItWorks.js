import React from "react";
import { ArticleTag, Speaker } from "./ui";
import { T } from "../lib/i18n";

// The tab labels are German in every UI language, so their English meaning is shown here as content.
const TABS = [
  ["Lernen", "Learn"],
  ["Üben", "Practice"],
  ["Grammatik", "Grammar"],
  ["Wörter", "Words"],
  ["Ich", "Me"],
];

/** A short orientation for new learners. Used in onboarding and, later, from Profile → Settings. */
export default function HowItWorks({ level = "A1" }) {
  return (
    <div className="how">
      <div className="how-tip">
        <span className="how-icon" aria-hidden="true">🔊</span>
        <div>
          <b><T k="how.hearTitle" /></b>
          <p><T k="how.hearText" /></p>
          <div className="how-sample">
            <span className="how-word">
              <ArticleTag art="der" /> Tisch
            </span>
            <span className="muted">table</span>
            <Speaker text="der Tisch" size={18} />
          </div>
        </div>
      </div>

      <div className="how-tip">
        <span className="how-icon" aria-hidden="true">🎨</span>
        <div>
          <b><T k="how.artTitle" /></b>
          <p><T k="how.artText" /></p>
          <div className="how-arts">
            <ArticleTag art="der" /> <ArticleTag art="die" /> <ArticleTag art="das" />
          </div>
        </div>
      </div>

      <div className="how-tip">
        <span className="how-icon" aria-hidden="true">🧭</span>
        <div>
          <b><T k="how.tabsTitle" /></b>
          <p><T k="how.tabsText" /></p>
          <ul className="how-tabs">
            {TABS.map(([de, en]) => (
              <li key={de}>
                <b>{de}</b> <span className="muted">{en}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="how-tip">
        <span className="how-icon" aria-hidden="true">💬</span>
        <div>
          <b><T k="how.helpTitle" /></b>
          <p><T k={level === "A1" ? "how.helpA1" : "how.helpA2"} /></p>
        </div>
      </div>
    </div>
  );
}
