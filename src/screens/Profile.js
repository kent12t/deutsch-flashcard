import React, { useRef, useState } from "react";
import { Button, Ring, Rich, Sheet } from "../components/ui";
import HowItWorks from "../components/HowItWorks";
import { T, useT } from "../lib/i18n";
import { useStore, setState, levelInfo, liveStreak, today, ACHIEVEMENTS, stats, resetAll, importState, getState, setProfile, hasBackup, restoreBackup } from "../lib/store";
import { resizeAvatar } from "../lib/avatar";
import { canSpeak, speak, syncAmbience } from "../lib/fx";
import { hasRecognition } from "../lib/speech";
import { useSyncStatus, sendMagicLink, signOut, syncNow } from "../lib/sync";

function Heatmap({ days, goal }) {
  const t = useT();
  const cells = [];
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - 7 * 15 - end.getDay());
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const k = today(d);
    const xp = days[k]?.xp || 0;
    const lvl = xp === 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : xp < goal * 2 ? 3 : 4;
    cells.push(<i key={k} className={`hm-${lvl}`} title={`${k}: ${xp} XP`} />);
  }
  return <div className="heatmap" aria-label={t("profile.heatmap")}>{cells}</div>;
}

function SyncCard() {
  const t = useT();
  const sy = useSyncStatus();
  const [email, setEmail] = useState("");
  if (!sy.configured) return null;
  return (
    <section className="card">
      <div className="card-head">
        <h2><T k="profile.sync" /></h2>
        {sy.email && sy.syncing && <span className="muted small"><T k="profile.syncing" /></span>}
      </div>
      {sy.email ? (
        <>
          <p className="small">
            <Rich text={t("profile.signedIn", { email: sy.email })} />
          </p>
          <p className="muted small">{sy.lastSynced ? t("profile.lastSynced", { when: new Date(sy.lastSynced).toLocaleString() }) : t("profile.notSynced")}</p>
          <div className="row">
            <Button variant="secondary" size="sm" disabled={sy.syncing} onClick={() => syncNow()}>
              <T k="profile.syncNow" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => signOut()}>
              <T k="profile.signOut" />
            </Button>
          </div>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (email.trim()) sendMagicLink(email.trim());
          }}
        >
          <p className="muted small"><T k="profile.syncText" /></p>
          <div className="row">
            <input type="email" required autoComplete="email" placeholder="you@example.com" aria-label={t("profile.email")} className="answer-input" style={{ flex: 1, minWidth: 180 }} value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button variant="secondary" size="sm" type="submit">
              <T k="profile.sendLink" />
            </Button>
          </div>
          {sy.linkSent && <p className="small" role="status"><T k="profile.linkSent" /></p>}
        </form>
      )}
      {sy.error && <p className="small" role="alert" style={{ color: "var(--die)" }}>{sy.error}</p>}
    </section>
  );
}

export default function Profile() {
  const s = useStore();
  const t = useT();
  const lv = levelInfo(s.xp);
  const fileRef = useRef(null);
  const photoRef = useRef(null);
  const [name, setName] = useState(s.profile?.name || "");
  const [howOpen, setHowOpen] = useState(false);
  const avatar = s.profile?.avatar || "./assets/kent.png";
  const saveName = () => {
    const n = name.trim().slice(0, 30);
    setName(n);
    if (n !== (s.profile?.name || "")) setProfile({ name: n });
  };
  function pickPhoto(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    resizeAvatar(file).then((a) => setProfile({ avatar: a }), (err) => alert(err.message));
  }
  const setSetting = (k, v) => {
    setState((st) => {
      st.settings[k] = v;
      st.settingsUpdatedAt = Date.now();
    });
    if (k === "sound" || k === "ambience") syncAmbience();
  };
  const acc = s.stats.answered ? Math.round((s.stats.correct / s.stats.answered) * 100) : 0;

  function exportData() {
    const blob = new Blob([JSON.stringify(getState(), null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `deutsch-progress-${today()}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }
  function importData(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((txt) => {
      try {
        importState(txt);
        alert(t("profile.restored"));
      } catch (err) {
        alert(err.message);
      }
    });
  }

  return (
    <div className="page">
      <section className="card profile-hero">
        <Ring value={lv.pct} size={96} stroke={8} color="var(--gold)">
          <img src={avatar} alt="" className="avatar" />
        </Ring>
        <div>
          <input
            className="name-input"
            value={name}
            maxLength={30}
            placeholder={t("profile.namePlaceholder")}
            aria-label={t("profile.name")}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
          <div className="row photo-row">
            <button className="link-btn" onClick={() => photoRef.current?.click()}>
              <T k="profile.changePhoto" />
            </button>
            {s.profile?.avatar && (
              <button className="link-btn" onClick={() => setProfile({ avatar: null })}>
                <T k="profile.removePhoto" />
              </button>
            )}
            <input ref={photoRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
          </div>
          <div className="eyebrow"><T k="profile.level" vars={{ n: lv.level }} /></div>
          <h1>{lv.title}</h1>
          <div className="muted small">
            <T k="profile.toNext" vars={{ a: lv.into, b: lv.span, n: lv.level + 1 }} />
          </div>
        </div>
      </section>

      <div className="stat-grid">
        <div className="stat-tile orange">
          <span><T k="profile.streak" /></span>
          <b>🔥 {liveStreak(s)}</b>
          <small><T k="profile.streakBest" vars={{ n: s.streak.best, f: s.streak.freezes }} /></small>
        </div>
        <div className="stat-tile gold">
          <span><T k="profile.totalXp" /></span>
          <b>{s.xp}</b>
        </div>
        <div className="stat-tile blue">
          <span><T k="profile.learned" /></span>
          <b>{stats.learnedCount(s)}</b>
          <small><T k="profile.masteredN" vars={{ n: stats.masteredCount(s) }} /></small>
        </div>
        <div className="stat-tile green">
          <span><T k="profile.accuracy" /></span>
          <b>{acc}%</b>
          <small><T k="profile.answersN" vars={{ n: s.stats.answered }} /></small>
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2><T k="profile.activity" /></h2>
          <span className="muted small"><T k="profile.last16" /></span>
        </div>
        <Heatmap days={s.days} goal={s.goal} />
      </section>

      <section className="card">
        <div className="card-head">
          <h2><T k="profile.achievements" /></h2>
          <span className="muted small">
            {Object.keys(s.achievements).length}/{ACHIEVEMENTS.length}
          </span>
        </div>
        <div className="ach-grid">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className={`ach ${s.achievements[a.id] ? "got" : ""}`} title={t(`ach.${a.id}`)}>
              <span className="ach-icon">{a.icon}</span>
              <b>{a.name}</b>
              <small><T k={`ach.${a.id}`} /></small>
            </div>
          ))}
        </div>
      </section>

      <SyncCard />

      <section className="card settings">
        <h2><T k="profile.settings" /></h2>
        <div className="setting">
          <span><T k="profile.goal" /></span>
          <div className="seg">
            {[20, 50, 100, 200].map((g) => (
              <button key={g} className={s.goal === g ? "on" : ""} onClick={() => setState((st) => (st.goal = g))}>
                {g}
              </button>
            ))}
          </div>
        </div>
        <div className="setting">
          <span><T k="profile.theme" /></span>
          <div className="seg">
            {[
              ["system", "profile.themeAuto"],
              ["light", "profile.themeLight"],
              ["dark", "profile.themeDark"],
            ].map(([v, l]) => (
              <button key={v} className={s.settings.theme === v ? "on" : ""} onClick={() => setSetting("theme", v)}>
                <T k={l} />
              </button>
            ))}
          </div>
        </div>
        <div className="setting setting-lang">
          <span><T k="settings.uiLang" /></span>
          <div className="seg">
            {[
              ["auto", "settings.uiLangAuto"],
              ["en", "settings.uiLangEn"],
              ["de", "settings.uiLangDe"],
            ].map(([v, l]) => (
              <button key={v} className={(s.settings.uiLang || "auto") === v ? "on" : ""} onClick={() => setSetting("uiLang", v)}>
                <T k={l} />
              </button>
            ))}
          </div>
        </div>
        <div className="setting">
          <span><T k="ob.howTitle" /></span>
          <Button size="sm" variant="secondary" onClick={() => setHowOpen(true)}>
            <T k="ob.howShow" />
          </Button>
        </div>
        <label className="setting">
          <span><T k="profile.sound" /></span>
          <input type="checkbox" className="switch" checked={s.settings.sound} onChange={(e) => setSetting("sound", e.target.checked)} />
        </label>
        <label className="setting">
          <span><T k="profile.ambience" /></span>
          <input type="checkbox" className="switch" checked={!!s.settings.ambience} disabled={!s.settings.sound} onChange={(e) => setSetting("ambience", e.target.checked)} />
        </label>
        <label className="setting">
          <span><T k="profile.autoSpeak" /></span>
          <input type="checkbox" className="switch" checked={s.settings.autoSpeak} onChange={(e) => setSetting("autoSpeak", e.target.checked)} />
        </label>
        {hasRecognition() && (
          <label className="setting">
            <span><T k="profile.speaking" /></span>
            <input type="checkbox" className="switch" checked={s.settings.speaking !== false} onChange={(e) => setSetting("speaking", e.target.checked)} />
          </label>
        )}
        {canSpeak() && (
          <div className="setting">
            <span><T k="profile.speed" /></span>
            <div className="seg">
              {[
                [0.7, "profile.slow"],
                [0.9, "profile.normal"],
                [1.05, "profile.fast"],
              ].map(([v, l]) => (
                <button
                  key={v}
                  className={s.settings.rate === v ? "on" : ""}
                  onClick={() => {
                    setSetting("rate", v);
                    speak("Guten Tag!", v);
                  }}
                >
                  <T k={l} />
                </button>
              ))}
            </div>
          </div>
        )}
        <div className="setting">
          <span><T k="profile.backup" /></span>
          <div className="row">
            <Button variant="secondary" size="sm" onClick={exportData}>
              <T k="profile.export" />
            </Button>
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <T k="common.import" />
            </Button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={importData} />
          </div>
        </div>
        <div className="setting">
          <span><T k="profile.reset" /></span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (confirm(t("profile.resetConfirm"))) resetAll();
            }}
          >
            <T k="profile.resetBtn" />
          </Button>
        </div>
        {hasBackup() && (
          <div className="setting">
            <span><T k="profile.undo" /></span>
            <Button variant="secondary" size="sm" onClick={() => restoreBackup() && alert(t("profile.restored"))}>
              <T k="profile.undoBtn" />
            </Button>
          </div>
        )}
        <p className="muted small"><T k="profile.saved" /></p>
      </section>

      <Sheet open={howOpen} title={t("ob.howTitle")} onClose={() => setHowOpen(false)}>
        <HowItWorks level={s.startLevel === "A1" ? "A1" : "A2"} />
      </Sheet>

      <footer className="credit">
        <img src="./assets/kent.png" alt="" />
        <span>Created by Kent · Viel Erfolg!</span>
      </footer>
    </div>
  );
}
