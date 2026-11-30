// Speech recognition (Web Speech API) for speaking practice.
import { getState } from "./store";
import { check } from "./answer";

const SNOOZE_KEY = "df-speak-snooze";
const OFF_KEY = "df-speak-off";

let snoozedUntil = 0;
let offForSession = false;
try {
  snoozedUntil = Number(sessionStorage.getItem(SNOOZE_KEY)) || 0;
  offForSession = sessionStorage.getItem(OFF_KEY) === "1";
} catch {
  /* sessionStorage unavailable */
}

const Recognition = () =>
  typeof window === "undefined" ? null : window.SpeechRecognition || window.webkitSpeechRecognition || null;

/** Does this browser have speech recognition at all? (ignores settings) */
export const hasRecognition = () => !!Recognition();

export const isSnoozed = () => Date.now() < snoozedUntil;

/** Can we offer speaking exercises right now? */
export function canListen() {
  if (!hasRecognition() || offForSession || isSnoozed()) return false;
  return getState().settings.speaking !== false;
}

export function snoozeSpeaking(minutes = 15) {
  snoozedUntil = Date.now() + minutes * 60000;
  try {
    sessionStorage.setItem(SNOOZE_KEY, String(snoozedUntil));
  } catch {
    /* ignore */
  }
}

/** Switch speaking off until the tab is closed (e.g. microphone permission denied). */
export function disableSpeakingForSession() {
  offForSession = true;
  try {
    sessionStorage.setItem(OFF_KEY, "1");
  } catch {
    /* ignore */
  }
}

const ERROR_CODES = {
  "not-allowed": "denied",
  "service-not-allowed": "denied",
  "no-speech": "no-speech",
  "audio-capture": "no-mic",
  network: "network",
  aborted: "aborted",
};

/** Error with a stable `code`: denied | no-speech | no-mic | network | aborted | timeout | unsupported | error */
const fail = (code, message) => Object.assign(new Error(message || code), { code });

/** Listen for one utterance. Resolves { transcripts } (best alternative first). */
export function listenOnce({ lang = "de-DE", maxAlternatives = 5, timeout = 8000 } = {}) {
  const R = Recognition();
  if (!R) return Promise.reject(fail("unsupported", "Speech recognition is not supported"));
  return new Promise((resolve, reject) => {
    const rec = new R();
    rec.lang = lang;
    rec.maxAlternatives = maxAlternatives;
    rec.interimResults = false;
    rec.continuous = false;
    let done = false;
    let transcripts = [];
    let timer;
    const finish = (err) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
      if (err) reject(err);
      else if (transcripts.length) resolve({ transcripts });
      else reject(fail("no-speech"));
    };
    timer = setTimeout(() => finish(fail("timeout")), timeout);
    rec.onresult = (e) => {
      const res = e.results?.[e.resultIndex ?? 0] || e.results?.[0];
      transcripts = [];
      for (let i = 0; res && i < res.length; i++) {
        const t = String(res[i].transcript || "").trim();
        if (t) transcripts.push(t);
      }
    };
    rec.onerror = (e) => finish(fail(ERROR_CODES[e.error] || "error", e.error));
    rec.onend = () => finish();
    try {
      rec.start();
    } catch (e) {
      finish(fail("error", e.message));
    }
  });
}

/**
 * Grade what the recogniser heard. Pure.
 * q: { answer, article? (nouns: the article may be missing), wordDe? (the noun without article) }
 * Returns { ok, note?, heard, typo? } where heard is the matching transcript (or the first one).
 */
export function gradeSpeech(transcripts, q) {
  const list = (transcripts || []).filter(Boolean);
  const heard = list[0] || "";
  for (const t of list) {
    const r = check(t, q.answer);
    if (r.ok) return { ok: true, heard: t, typo: !!r.typo };
  }
  if (q.article && q.wordDe) {
    for (const t of list) {
      if (check(t, q.wordDe).ok) return { ok: true, heard: t, note: `Remember the article: **${q.article}** ${q.wordDe}` };
    }
  }
  return { ok: false, heard };
}
