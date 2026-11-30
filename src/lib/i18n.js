import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getState, useStore } from "./store";
import { buildWords } from "./words";
import { UNITS, LEVELS } from "../data/curriculum";
import { STORIES } from "../data/stories";
import { STRINGS } from "../i18n/strings";

/**
 * Progressive immersion: the app's own text follows the learner's level.
 * `settings.uiLang` is "en" | "de" | "auto" (default). Auto = English while the
 * current unit is A1, German from A2 on (or when the learner started at A2+).
 */

// Same logic as unitProgress / pickNextUnit in screens/Home.js, kept here so this
// module does not depend on a screen (and stays importable from plain tests).
function unitComplete(unit, words, state) {
  const uw = words.filter((w) => w.unit === unit.id);
  const learned = uw.filter((w) => state.words?.[w.key]?.c > 0).length;
  const pct = uw.length ? learned / uw.length : 0;
  const gDone = !!state.grammar?.[unit.grammar]?.done;
  const hasStory = !!STORIES[unit.id];
  const sDone = !!state.stories?.[unit.id]?.done;
  return pct >= 0.8 && gDone && (!hasStory || sDone);
}

/** CEFR level of the learner's current unit. */
export function currentLevel(state) {
  const startLevel = state.startLevel || "A1";
  const words = buildWords(state.custom || []);
  const from = Math.max(0, LEVELS.findIndex((l) => l.id === startLevel));
  const ok = new Set(LEVELS.slice(from).map((l) => l.id));
  const done = new Map();
  const complete = (u) => {
    if (!done.has(u.id)) done.set(u.id, unitComplete(u, words, state));
    return done.get(u.id);
  };
  const unit = UNITS.find((u) => ok.has(u.level) && !complete(u)) || UNITS.find((u) => !complete(u)) || UNITS[UNITS.length - 1];
  return unit.level;
}

let memo = { deps: null, lang: "en" };
const sameDeps = (a, b) => a && a.length === b.length && a.every((x, i) => x === b[i]);

/** "en" | "de" for a state object. */
export function uiLang(state) {
  const pref = state.settings?.uiLang;
  if (pref === "en" || pref === "de") return pref;
  if (state.startLevel && state.startLevel !== "A1") return "de";
  const deps = [state.words, state.grammar, state.stories, state.startLevel, state.custom];
  if (!sameDeps(memo.deps, deps)) memo = { deps, lang: currentLevel(state) === "A1" ? "en" : "de" };
  return memo.lang;
}

const interpolate = (s, vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s);

/** Translate a key into the given language (default: the live UI language). */
export function t(key, vars, lang) {
  const row = STRINGS[key];
  if (!row) return key;
  return interpolate(row[lang || uiLang(getState())] ?? row.en, vars);
}

/** The English text for a key, used by the German tooltip. */
const english = (key, vars) => interpolate(STRINGS[key]?.en ?? key, vars);

/** Current UI language; re-renders on settings or level changes. */
export function useUiLang() {
  return useStore((s) => uiLang(s));
}

/** `const t = useT()`: a translate function bound to the live UI language. */
export function useT() {
  const lang = useUiLang();
  return useCallback((key, vars) => t(key, vars, lang), [lang]);
}

const HOLD_MS = 450;

/**
 * A translated string. In German it shows the English on hover (title) and on
 * long-press (a small bubble), so beginners are never stuck.
 */
export function T({ k, vars, as: Tag = "span", className = "" }) {
  const lang = useUiLang();
  const [bubble, setBubble] = useState(null);
  const timer = useRef(0);
  const hide = useRef(0);
  const swallow = useRef(false);
  useEffect(() => () => (clearTimeout(timer.current), clearTimeout(hide.current)), []);
  const text = t(k, vars, lang);
  if (lang !== "de") return <Tag className={className || undefined}>{text}</Tag>;
  const en = english(k, vars);
  const start = (e) => {
    const el = e.currentTarget;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = el.getBoundingClientRect();
      swallow.current = true;
      setBubble({ x: Math.min(Math.max(r.left + r.width / 2, 130), window.innerWidth - 130), y: Math.max(r.top, 48) });
      clearTimeout(hide.current);
      hide.current = setTimeout(() => setBubble(null), 2600);
    }, HOLD_MS);
  };
  const cancel = () => clearTimeout(timer.current);
  return (
    <>
      <Tag
        className={`t-tip ${className}`.trim()}
        title={en}
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (swallow.current) {
            swallow.current = false;
            e.stopPropagation();
            e.preventDefault();
          }
        }}
      >
        {text}
      </Tag>
      {bubble &&
        createPortal(
          <span className="t-bubble" role="tooltip" style={{ left: bubble.x, top: bubble.y }}>
            {en}
          </span>,
          document.body
        )}
    </>
  );
}

