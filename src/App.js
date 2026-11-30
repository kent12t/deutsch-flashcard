import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { Icon, Ring, Rich } from "./components/ui";
import { T, useT, useUiLang, t as tr } from "./lib/i18n";
import { useStore, onEvent, requestPersistence, levelInfo, liveStreak, today } from "./lib/store";
import { buildWords } from "./lib/words";
import { play, confetti } from "./lib/fx";
import Home from "./screens/Home";
import Practice from "./screens/Practice";
import Grammar, { LessonView } from "./screens/Grammar";
import Words from "./screens/Words";
import Profile from "./screens/Profile";
import Story from "./screens/Story";
import Journey from "./screens/Journey";
import Notebook from "./screens/Notebook";
import Session from "./screens/Session";
import Onboarding from "./screens/Onboarding";
import DeckImport from "./screens/Decks";
import { Blitz, Match, VerbGym } from "./screens/Games";

const AppCtx = createContext(null);
export const useApp = () => useContext(AppCtx);

const TABS = [
  { id: "home", label: "Lernen", icon: "home" },
  { id: "practice", label: "Üben", icon: "practice" },
  { id: "grammar", label: "Grammatik", icon: "grammar" },
  { id: "words", label: "Wörter", icon: "words" },
  { id: "profile", label: "Ich", icon: "user" },
];

export default function App() {
  const [tab, setTab] = useState(() => (location.hash.slice(1) && TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : "home"));
  const [overlay, setOverlay] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [levelUp, setLevelUp] = useState(null);
  const custom = useStore((s) => s.custom);
  const theme = useStore((s) => s.settings.theme);
  const needsOnboarding = useStore((s) => s.xp === 0 && !s.onboarded);
  const words = useMemo(() => buildWords(custom), [custom]);
  const t = useT();
  const lang = useUiLang();

  useEffect(() => {
    requestPersistence();
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    history.replaceState(null, "", `#${tab}`);
    window.scrollTo(0, 0);
  }, [tab]);

  useEffect(
    () =>
      onEvent((e) => {
        if (e.type === "levelup") {
          setLevelUp(e);
          play("levelup");
          confetti(180);
          return;
        }
        const toast =
          e.type === "achievement"
            ? { icon: e.ach.icon, title: tr("app.achUnlocked"), text: e.ach.name }
            : e.type === "goal"
              ? { icon: "🎯", title: tr("app.goalTitle"), text: tr("app.goalText") }
              : { icon: e.icon, text: e.text };
        if (e.type === "goal") confetti(80);
        const id = Math.random();
        setToasts((ts) => [...ts, { ...toast, id }]);
        setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3800);
      }),
    []
  );

  const ctx = useMemo(
    () => ({
      words,
      tab,
      setTab,
      startSession: (cfg) => setOverlay({ type: "session", key: Date.now(), ...cfg }),
      openLesson: (id) => setOverlay({ type: "lesson", id }),
      openStory: (id) => setOverlay({ type: "story", id }),
      openGame: (name) => setOverlay({ type: "game", name }),
      openJourney: () => setOverlay({ type: "journey" }),
      openNotebook: () => setOverlay({ type: "notebook" }),
      close: () => setOverlay(null),
    }),
    [words, tab]
  );

  let overlayEl = null;
  if (overlay?.type === "session")
    overlayEl = <Session {...overlay} key={overlay.key} onExit={() => setOverlay(overlay.back || null)} />;
  else if (overlay?.type === "lesson") overlayEl = <LessonView id={overlay.id} />;
  else if (overlay?.type === "story") overlayEl = <Story unitId={overlay.id} />;
  else if (overlay?.type === "journey") overlayEl = <Journey />;
  else if (overlay?.type === "notebook") overlayEl = <Notebook />;
  else if (overlay?.type === "game") {
    const G = { blitz: Blitz, match: Match, gym: VerbGym }[overlay.name];
    overlayEl = <G />;
  }

  return (
    <AppCtx.Provider value={ctx}>
      <div className={`app ${overlayEl ? "app-overlay" : "app-shell"}`}>
        {overlayEl ? (
          <div className="overlay">{overlayEl}</div>
        ) : needsOnboarding ? (
          <Onboarding />
        ) : (
          <>
            <TopBar />
            <main className="main">
              {tab === "home" && <Home />}
              {tab === "practice" && <Practice />}
              {tab === "grammar" && <Grammar />}
              {tab === "words" && <Words />}
              {tab === "profile" && <Profile />}
            </main>
            <nav className="tabbar" aria-label={t("app.mainNav")}>
              <button className="rail-brand" onClick={() => setTab("home")} aria-label={t("app.home")}>
                <span className="brand-flag" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="brand-name">Deutsch</span>
              </button>
              {TABS.map((t) => (
                <button key={t.id} className={`tab ${tab === t.id ? "active" : ""}`} onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined}>
                  <Icon name={t.icon} size={22} />
                  <span>{t.label}</span>
                </button>
              ))}
            </nav>
          </>
        )}
        <DeckImport />
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className="toast">
              <span className="toast-icon">{t.icon}</span>
              <div>
                {t.title && <div className="toast-title">{t.title}</div>}
                <div className="toast-text">{t.text}</div>
              </div>
            </div>
          ))}
        </div>
        {levelUp && (
          <div className="levelup-backdrop" onClick={() => setLevelUp(null)}>
            <div className="levelup">
              <div className="levelup-badge">{levelUp.level}</div>
              <h2>
                <T k="app.levelUp" />
              </h2>
              <p>
                <Rich text={t("app.levelUpText", { title: levelUp.title })} />
              </p>
              <button className="btn btn-primary btn-lg btn-block" onClick={() => setLevelUp(null)}>
                <T k="app.keepGoing" />
              </button>
            </div>
          </div>
        )}
      </div>
    </AppCtx.Provider>
  );
}

function TopBar() {
  const s = useStore();
  const t = useT();
  const { setTab } = useApp();
  const lv = levelInfo(s.xp);
  const streak = liveStreak(s);
  const todayXp = s.days[today()]?.xp || 0;
  const doneToday = s.streak.last === today();
  return (
    <header className="topbar">
      <button className="brand" onClick={() => setTab("home")} aria-label={t("app.home")}>
        <span className="brand-flag" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="brand-name">Deutsch</span>
      </button>
      <div className="topbar-stats">
        <button className={`pill streak ${doneToday ? "lit" : ""}`} onClick={() => setTab("profile")} title={t("app.streakTip", { n: streak })}>
          🔥 <b>{streak}</b>
        </button>
        <button className="pill" onClick={() => setTab("profile")} title={t("app.levelTip", { level: lv.level, xp: s.xp })}>
          <span className="lvl">{lv.level}</span>
          <b>{s.xp}</b>
          <small>XP</small>
        </button>
        <button className="goal-mini" onClick={() => setTab("home")} title={t("app.goalTip", { a: todayXp, b: s.goal })}>
          <Ring value={todayXp / s.goal} size={34} stroke={4} color={todayXp >= s.goal ? "var(--ok)" : "var(--gold)"}>
            <span style={{ fontSize: 12 }}>{todayXp >= s.goal ? "✓" : "🎯"}</span>
          </Ring>
        </button>
      </div>
    </header>
  );
}
