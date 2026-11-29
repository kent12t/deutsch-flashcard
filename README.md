# Deutsch Flashcards

Started as a vocab drill for my German 1 class (half of A1). Now it's a full self-study app that takes you from **A1 to B1**.

Live: https://deutsch-flashcard.vercel.app/

## What's inside

- **Learning path**: 19 units across A1 → A2 → B1. The first four are my original class quizzes (594 words); the other 15 add ~370 new words (family, home, health, travel, work, environment, media, politics, relationships…).
- **Grammar**: 22 lessons (sein, present tense, word order, articles, accusative, dative, modal & separable verbs, Perfekt, Präteritum, two-way prepositions, adjective endings, Konjunktiv II, passive, relative clauses…), each with explanations, tables, examples you can listen to, and exercises (multiple choice, fill the gap, build the sentence).
- **Smart practice**: spaced repetition (Leitner boxes). Question types get harder as a word gets stronger: multiple choice → article → typing → listening → plural.
- **Forgiving checking**: accepts `ae/oe/ue/ss`, wrong capitals and one-letter typos, and tells you what to fix. Type `der Tisch` or use the article buttons.
- **Arcade**: Artikel-Blitz (der/die/das in 60 s), Wort-Paare (matching), Verb-Gym (conjugation sprints in Präsens, Perfekt or Präteritum), Hör-Training (listen and type).
- **Gamification**: XP and levels, daily goal, streaks with streak freezes, daily quests, combos, 18 achievements, and an activity heatmap.
- **Your own words**: add words you come across; they join your reviews.
- **Exam mode / class decks**: the original strict mode (article + word + plural), filtered by Quiz 1–4.
- Pronunciation via the browser's German voice, sound effects, light/dark theme, and progress export/import.

Progress is stored in `localStorage`. Vocabulary is bundled in `src/data/` (no backend).

## Cloud sync (optional)

Progress can sync across devices through a Supabase project with magic-link sign-in. It is off unless `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set at build time. Setup and SQL: [docs/sync.md](docs/sync.md).

## High-quality audio

`speak()` plays pre-generated mp3s from `public/audio/` when available and falls back to the browser's speech synthesis otherwise.
Generate them once (needs a TTS key; files are named by a hash of the text, existing files are skipped):

```
TTS_PROVIDER=google GOOGLE_TTS_API_KEY=... npm run audio:gen   # voice via TTS_VOICE (default de-DE-Neural2-B)
TTS_PROVIDER=openai OPENAI_API_KEY=...      npm run audio:gen
```

Without a key it only prints how many texts and characters it would synthesise. It covers every word (with article), example sentence and grammar example, and rewrites `public/audio/manifest.json`. Commit the mp3s and manifest to ship them.

## Development

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm test         # unit tests (Vitest)
npm run build
```

Content lives in plain JS files that are easy to edit:

- `src/data/curriculum.js`: units and vocab (`n|der|Tisch|Tische|table`)
- `src/data/grammar.js`: lessons and exercises
- `src/data/verbs.js`: conjugation tables for the Verb-Gym
- `src/data/classDeck.json`: snapshot of the original class vocab

## Install as an app (PWA)

The app is an installable, offline-capable PWA. Use "Install" / "Add to Home Screen" in your browser; after the first load it works offline. When a new version is available, an "Update available" toast offers a Reload.
