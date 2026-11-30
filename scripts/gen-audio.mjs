// Generate German TTS mp3s into public/audio/<hash>.mp3 and public/audio/manifest.json.
// Run: npm run audio:gen   (TTS_PROVIDER=google|openai plus the provider's API key)
import fs from "node:fs";
import path from "node:path";
import { buildWords, displayDe } from "../src/lib/words.js";
import { GRAMMAR } from "../src/data/grammar.js";
import { STORIES } from "../src/data/stories/index.js";
import { EPISODES, ITEMS } from "../src/data/journey/index.js";
import { audioKey, normalise } from "../src/lib/audiokey.js";

const DIR = path.resolve("public/audio");

const PROVIDERS = {
  google: {
    key: "GOOGLE_TTS_API_KEY",
    async synth(text, key) {
      const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: { text },
          voice: { languageCode: "de-DE", name: process.env.TTS_VOICE || "de-DE-Neural2-B" },
          audioConfig: { audioEncoding: "MP3" },
        }),
      });
      if (!r.ok) throw new Error(`google ${r.status}: ${await r.text()}`);
      return Buffer.from((await r.json()).audioContent, "base64");
    },
  },
  openai: {
    key: "OPENAI_API_KEY",
    async synth(text, key) {
      const r = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify({ model: process.env.TTS_MODEL || "tts-1", voice: process.env.TTS_VOICE || "alloy", input: text, response_format: "mp3" }),
      });
      if (!r.ok) throw new Error(`openai ${r.status}: ${await r.text()}`);
      return Buffer.from(await r.arrayBuffer());
    },
  },
};

function collectTexts() {
  const set = new Set();
  const add = (t) => {
    const n = normalise(t);
    if (n) set.add(n);
  };
  for (const w of buildWords()) {
    add(displayDe(w));
    (w.sentences || []).forEach((s) => add(s[0]));
  }
  for (const g of GRAMMAR) for (const b of g.blocks || []) if (b.ex) b.ex.forEach((e) => add(e[0]));
  for (const s of Object.values(STORIES)) s.lines.forEach((l) => add(l.de));
  // Die Reise: dialogue lines, and each announcement as it is played (all lines in one clip)
  for (const ep of Object.values(EPISODES)) for (const list of Object.values(ep.scenes)) list.forEach((n) => n.who && add(n.de));
  for (const it of Object.values(ITEMS)) if (it.kind === "announcement") add(it.lines.map((l) => l.de).join(" "));
  return [...set];
}

const texts = collectTexts();
fs.mkdirSync(DIR, { recursive: true });
const entries = [];
for (const text of texts) entries.push({ text, hash: await audioKey(text) });
const todo = entries.filter((e) => !fs.existsSync(path.join(DIR, `${e.hash}.mp3`)));
const chars = todo.reduce((n, e) => n + e.text.length, 0);

const name = process.env.TTS_PROVIDER;
const provider = PROVIDERS[name];
const apiKey = provider && process.env[provider.key];
console.log(`${texts.length} texts, ${todo.length} to generate (~${chars} characters)`);

if (!provider || !apiKey) {
  console.log(
    name && !provider
      ? `Unknown TTS_PROVIDER "${name}" (use google or openai).`
      : "No TTS provider/key set (TTS_PROVIDER=google + GOOGLE_TTS_API_KEY, or openai + OPENAI_API_KEY). Dry run only."
  );
  process.exit(0);
}

for (const [i, e] of todo.entries()) {
  fs.writeFileSync(path.join(DIR, `${e.hash}.mp3`), await provider.synth(e.text, apiKey));
  console.log(`[${i + 1}/${todo.length}] ${e.text}`);
}
const manifest = {};
for (const e of entries) if (fs.existsSync(path.join(DIR, `${e.hash}.mp3`))) manifest[e.hash] = true;
fs.writeFileSync(path.join(DIR, "manifest.json"), JSON.stringify(manifest, null, 1) + "\n");
console.log(`Wrote manifest with ${Object.keys(manifest).length} entries.`);
