import { getState } from "./store";
import { audioKey } from "./audiokey";

// ── Sound effects (synthesised, no assets) ──────────────────────────────
let ctx;
function tone(freq, start, dur, type = "sine", gain = 0.12) {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t = ctx.currentTime + start;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// ── Journey foley (docs/journey.md, "Sound design"): paper, ink and rail, all synthesised ──
let noiseBuf;
function noise(start, dur, { freq = 1200, q = 1, gain = 0.2, sweepTo } = {}) {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  const f = ctx.createBiquadFilter();
  f.type = "bandpass";
  f.Q.value = q;
  const g = ctx.createGain();
  const t = ctx.currentTime + start;
  f.frequency.setValueAtTime(freq, t);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + Math.min(0.01, dur / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}
/** A pitch drop: the body of a thump. */
function drop(start, dur, from, to, gain) {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  const t = ctx.currentTime + start;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}
/** A bell: a fundamental plus an inharmonic partial with a long decay. */
function bell(freq, start, gain = 0.09) {
  tone(freq, start, 1.6, "sine", gain);
  tone(freq * 2.76, start, 0.7, "sine", gain * 0.35);
  tone(freq * 5.4, start, 0.25, "sine", gain * 0.12);
}

const SOUNDS = {
  stamp: () => { drop(0, 0.16, 140, 55, 0.35); noise(0, 0.035, { freq: 2400, q: 0.8, gain: 0.25 }); },
  paper: () => noise(0, 0.2, { freq: 900, sweepTo: 3200, q: 0.6, gain: 0.08 }),
  ticket: () => { noise(0, 0.03, { freq: 3500, q: 2, gain: 0.2 }); noise(0.09, 0.03, { freq: 3000, q: 2, gain: 0.2 }); },
  gong: () => { bell(659, 0); bell(523, 0.42); },
  horn: () => { tone(220, 0, 0.55, "sawtooth", 0.035); tone(277, 0, 0.55, "sawtooth", 0.03); },
  postcard: () => { SOUNDS.paper(); setTimeout(() => SOUNDS.stamp(), 260); },
  correct: () => { tone(660, 0, 0.12, "triangle"); tone(990, 0.08, 0.18, "triangle"); },
  combo: () => { tone(660, 0, 0.1, "triangle"); tone(880, 0.07, 0.1, "triangle"); tone(1320, 0.14, 0.2, "triangle"); },
  wrong: () => { tone(200, 0, 0.18, "sawtooth", 0.06); tone(150, 0.1, 0.22, "sawtooth", 0.06); },
  tap: () => tone(520, 0, 0.05, "sine", 0.05),
  tick: () => tone(1200, 0, 0.03, "square", 0.03),
  finish: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.25, "triangle")),
  levelup: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.07, 0.3, "triangle", 0.1)),
};

export function play(name) {
  if (!getState().settings.sound) return;
  try {
    SOUNDS[name]?.();
  } catch {
    /* audio blocked */
  }
}

// ── Speech ──────────────────────────────────────────────────────────────
let voice = null;
function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  voice = voices.find((v) => v.lang === "de-DE" && /Google|Anna|Petra|Helena|Katja/i.test(v.name)) || voices.find((v) => v.lang?.startsWith("de")) || null;
}
if (typeof window !== "undefined" && window.speechSynthesis) {
  pickVoice();
  window.speechSynthesis.onvoiceschanged = pickVoice;
}
// Pre-generated mp3s (see scripts/gen-audio.mjs); manifest maps hash → true.
let manifest = null;
let manifestPromise = null;
function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch("/audio/manifest.json")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((m) => (manifest = m && typeof m === "object" ? m : {}));
  }
  return manifestPromise;
}
if (typeof window !== "undefined") loadManifest();

export const canSpeak = () =>
  typeof window !== "undefined" && (!!window.speechSynthesis || (!!manifest && Object.keys(manifest).length > 0));

let clip = null;
function speakSynth(text, rate) {
  if (!window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  if (voice) u.voice = voice;
  u.rate = rate;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

/** speak(text, { rate }) — a bare number is still accepted as the rate. */
export function speak(text, opts) {
  if (!text || typeof window === "undefined") return;
  const o = typeof opts === "number" ? { rate: opts } : opts || {};
  const rate = o.rate ?? getState().settings.rate ?? 0.9;
  loadManifest()
    .then(async () => {
      const key = manifest && (await audioKey(text));
      if (!key || !manifest[key]) return speakSynth(text, rate);
      window.speechSynthesis?.cancel();
      clip?.pause();
      clip = new Audio(`/audio/${key}.mp3`);
      clip.playbackRate = rate;
      clip.play().catch(() => speakSynth(text, rate));
    })
    .catch(() => speakSynth(text, rate));
}

// ── Confetti ────────────────────────────────────────────────────────────
export function confetti(count = 120) {
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas");
  c.className = "confetti";
  const dpr = window.devicePixelRatio || 1;
  c.width = innerWidth * dpr;
  c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const g = c.getContext("2d");
  g.scale(dpr, dpr);
  const colors = ["#2F6FED", "#E5484D", "#2BA471", "#F5A524", "#8E4EC6", "#1B1A17"];
  const parts = Array.from({ length: count }, () => ({
    x: innerWidth / 2 + (Math.random() - 0.5) * 120,
    y: innerHeight * 0.35,
    vx: (Math.random() - 0.5) * 14,
    vy: -Math.random() * 14 - 4,
    r: Math.random() * Math.PI,
    vr: (Math.random() - 0.5) * 0.4,
    w: 6 + Math.random() * 6,
    h: 4 + Math.random() * 4,
    c: colors[(Math.random() * colors.length) | 0],
  }));
  let frame = 0;
  (function tick() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of parts) {
      p.vy += 0.35;
      p.vx *= 0.99;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      g.save();
      g.translate(p.x, p.y);
      g.rotate(p.r);
      g.fillStyle = p.c;
      g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      g.restore();
    }
    if (++frame < 160) requestAnimationFrame(tick);
    else c.remove();
  })();
}
