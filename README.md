# Deutsch Flashcards

Started as a vocab drill for my German 1 class (half of A1). Now it's a full self-study app that takes you from **A1 to B1**.

Live: https://deutsch-flashcard.vercel.app/

## What's inside

- **Learning path**: 19 units across A1 → A2 → B1, drawn as a train journey (Berlin → Wien → Zürich). The first four are my original class quizzes (594 words); the other 15 add ~370 new words.
- **Words in context**: every word has example sentences; practice includes fill-the-gap, sentence listening and sentence building. New words are taught most-common first.
- **Unit dialogues**: each unit ends in a short two-person dialogue with audio and comprehension questions.
- **Grammar**: 22 lessons with explanations, tables, listenable examples and exercises.
- **Smart review**: FSRS spaced repetition. Question types get harder as a word gets stronger, and der/die/das rule hints explain gender patterns and exceptions.
- **Speaking**: "say it" and "read aloud" questions via the browser's speech recognition (Chrome, Edge, Android).
- **Forgiving checking**: accepts `ae/oe/ue/ss`, wrong capitals and one-letter typos, and tells you what to fix.
- **Die Reise (story mode)**: retrace great-aunt Hedda's 1974 rail journey from Berlin to Lake Constance in 80 days. Get by in German in each city, write her a postcard, collect passport stamps, and choose your trains; every ride is a practice session. Design and roadmap: [docs/journey.md](docs/journey.md).
- **Mistake diary**: wrong answers are grouped into patterns (articles, plurals, spelling, word order…) with a drill for the words you miss most.
- **Arcade**: Artikel-Blitz, Wort-Paare, Verb-Gym and Hör-Training.
- **Gamification**: XP and levels, daily goal, streaks with freezes, daily quests, combos, achievements and an activity heatmap.
- **Class decks**: paste your class word list (textbook formats like `der Tisch, -e – table`), practise it, and share it with classmates by link.
- **Immersion**: the app's own text switches to German from A2 (hover or long-press for English).
- Installable and offline (PWA), light/dark theme, desktop layout, progress export/import and optional cloud sync.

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
