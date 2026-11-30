# Die Reise: story mode design

Working title **Die Reise** ("the journey"). A story mode that turns the app's learning into a rail journey across German-speaking Europe, told through a passport, postcards and the things you pick up on the way. Inspired by *Around the World in 80 Days* and inkle's *80 Days*: a route you choose, a clock you race, and a story that reacts to how you get by.

This document is the source of truth for the mode. Issues for later phases link back here.

## The premise

Your great-aunt **Hedda** rode the trains of Europe in 1974 and sent a postcard home from every stop. Her album arrives in the post with gaps where cards went missing, and one last letter:

> *Ich habe einmal gewettet, dass ich in 80 Tagen von Berlin an den Bodensee komme. Ich habe verloren. Schaffst du es?*
> (I once bet I could get from Berlin to Lake Constance in 80 days. I lost. Can you do it?)

You start in Berlin with a passport, a small travel fund and her album. You finish at **Konstanz am Bodensee**, where Germany, Austria and Switzerland meet, and where Hedda lives now: every postcard you write is addressed to her there, and the last page of the story is her front door. In each city your passport is stamped on arrival; you get by in German, write Hedda a postcard to fill a gap in the album and pick your next train.

There is no fail state. Arriving after day 80 still ends the story, just with a different last page. The clock gives you stakes, and replays on other routes give you variety.

## The loop

```
  Arrive (stamp) ──► City episode ──► Postcard ──► Departures board ──► Train ride ──┐
       ▲                                             (choose a leg)    (a practice   │
       └──────────────────────────────────────────────────────────────  session) ◄───┘
```

| Step | What happens | Learning it carries |
|---|---|---|
| **Episode** | A short branching scene in the city: order at a bakery, ask for a platform, read a menu, help a stranger. You choose what to say. | Dialogue comprehension, picking the right phrasing, reading texts in context |
| **Items** | Documents you pick up: a receipt, a menu, a ticket, a station announcement, a newspaper clipping, song lyrics, a letter, a sign. Each one is something to read or hear, and the scene asks about it. They go in your suitcase (*Koffer*). | Reading and listening to "authentic" texts. They are written for the game, not real. |
| **Postcard** | Write home by assembling sentences from tiles, slot by slot. The card fills a gap in Hedda's album. | Sentence building, word order, tense |
| **Stamp** | On your first arrival in a city, your passport gets an ink stamp with the city and the journey day. | Reward and collection |
| **Departures board** | Pick a connection. Each leg has a train type, a cost in days and a price. | Reading timetable German |
| **Train ride** | The ride *is* a practice session. Faster trains are shorter sessions. A night train is a review of due words, since you sleep on it. | Spaced repetition, unit vocabulary |

### Days and money

Two resources, both in-game only:

- **Tage (days).** The clock starts at day 1. City episodes take 1 day; legs take 1–2 days depending on the train. A good choice in a scene can save a day, and a muddle can cost one.
- **Reisekasse (travel fund, €).** You start with €60. Correct answers on train rides (€2 each) and good outcomes in scenes earn money; tickets cost it. If you can't afford any ticket, you work a shift (*Jobben*): a 10-question session that costs a day and pays €3 per right answer. You can never get stuck.
- A city's episode costs 3 days the first time (scene choices can add or save some), and its money and day effects apply only once, so replaying a city can't farm the fund.

| Train | Days | Price | Ride |
|---|---|---|---|
| ICE / Railjet (RJ) | 1 | high | 8 questions |
| IC / RE (Regionalzug) | 2 | low | 12 questions |
| Nachtzug (night train) | 1 | medium | 12 questions, due words first: you review while you sleep |
| Fernbus | 2 | lowest | 10 questions |

A ride's words come in this order: due words (night train only), words you've seen from the destination's unit, words from your mistake diary, any word you've seen, then unseen words from the destination's unit.

### Choices and mistakes in scenes

Choices are what you say, in German. Some fit the situation; others are wrong in a way a learner might be (the wrong register, a false friend, a case error). A wrong choice doesn't fail the scene. The other character reacts the way they would, the scene shows a short note on why, and the story carries on, sometimes along a detour that costs a day. That gives each mistake a story, which is easier to remember than a red cross.

## The route

German-speaking Europe, so every scene can be in German. Cities are nodes with an approximate map position. Legs connect them. Each city links to a curriculum unit, so its scene and train ride use that unit's vocabulary, and a leg needs your CEFR level to reach the city's level (a locked leg shows *ab A2*).

| Country | Cities | Level |
|---|---|---|
| Deutschland | Berlin (start), Hamburg, Leipzig, Köln, Frankfurt, München | A1 → A2 |
| Österreich | Salzburg, Wien, Innsbruck, Graz | A2 |
| Schweiz | Zürich, Basel, Bern, Luzern | B1 |
| Elsewhere | Bozen (Südtirol), Vaduz (Liechtenstein), Luxemburg | B1 |
| Finale | Konstanz am Bodensee | — |

The first playable stretch (this phase) is **Prolog → Berlin → Hamburg or Leipzig**. Every other city exists on the board but shows *Fortsetzung folgt* (to be continued) until its episode is written.

## Passport, postcards, suitcase

These are the mode's visual language: physical paper things lying on the app's normal page. They take their *idea* from the stamp-and-postcard portfolio, not its fonts or styling. They use the app's own type (Bricolage Grotesque, Figtree) and its der/die/das colours as ink.

- **Passport (Reisepass).** One page per country. A stamp per city: shape and ink colour per country (round for Germany, oval for Austria, rectangular for Switzerland), city name, "Tag 12", a fixed small tilt per stamp, seeded so it never changes.
- **Postcards.** The front is a painting of the city (see *Painted scenery*); the back is your message and Hedda's address. The collection view is Hedda's album with your cards filling the gaps.
- **Suitcase (Koffer).** Items you have read, to reread any time.

- **Route map.** `src/components/RouteMap.js`, in the journey hub: an old folded railway map lying on the page, after board-game maps (*Ticket to Ride*: tinted countries, tracks with sleepers, round city tokens) and mid-century pictorial rail maps (neat-line border, title cartouche, compass rose, scale bar, hatched seas, Alps glyphs, rivers). The cities sit at their real `lon`/`lat` (equirectangular, longitude scaled by cos 50°); the geography is hand-simplified, with no map data dependency. Hedda's route (`journey.path`) is inked over the tracks in red pen. Visited stations carry a small stamp ring in their country's ink, the current one a pin, locked ones a dashed token, and the finish a gold ring. Reachable neighbours are buttons that open the departures board filtered to that city. The text alternative is the `aria-label` plus a "Your route so far" list.

### Type

- The app's own type (Bricolage Grotesque, Figtree) for everything, including stamps, postcards and letters.
- **Helix Mono** (SIL OFL 1.1, self-hosted and subset to Latin in `public/fonts/helix-mono/`, about 9 KB per weight) only for things a machine printed: receipts, tickets, the departures board and prices on menus. Telegrams will use it too. Never for body text, headings or anything handwritten.

### Painted scenery

City postcard fronts and episode backdrops come from `kent12t/paint-generator`'s studio painter as baked WebP stills (one per city, maybe two lights of day). A code scene per city (Brandenburger Tor, Speicherstadt, Stephansdom…) gives the accurate landmark; the painter supplies the brushwork. Until then, a postcard front is a simple placeholder: the city's colour field and the existing skyline silhouette.

## Daily and weekly goals

- **Telegramme (daily).** The existing daily quests, reframed as telegrams from Hedda's old friends, with journey tasks in the pool: "Write a postcard", "Take a train", "Read something in your suitcase again".
- **Wochenfahrplan (weekly).** One weekly target (for example 5 days with your goal met, or 2 cities) that pays out a rare stamp for the passport's back page and a travel-fund bonus.

## Mistake diary (Notizbuch)

A page of your recurring errors, built from a log of wrong answers in sessions and in scenes:

- Grouped by **kind**: article (der/die/das), plural, spelling and umlauts, meaning, word order, plus scene choices with their note.
- Each word shows how often you missed it and what you typed vs. the answer.
- **Üben** drills only those words.

It lives under *Üben* and the profile, and the journey's train ride favours diary words when there's room.

## Sound design

The current sounds are synth beeps (`src/lib/fx.js`). The proposal is to make sound **diegetic**: paper, ink, rail and stations. Everything is still synthesised with Web Audio (no audio files, works offline) and stays short and quiet under speech.

| Moment | Sound | How |
|---|---|---|
| Passport stamp | A soft thunk: body thump plus a short ink "tack" | Low sine drop 140→60 Hz + 30 ms bandpassed noise click |
| Item picked up / page turn | Paper slide | 180 ms noise through a sweeping bandpass, quick fade |
| Ticket bought | Two clicks of a ticket punch | Two filtered noise clicks 90 ms apart |
| Arrival at a station | A two-tone station gong, our own interval (not the DB chime) | Two bell partials (sine + inharmonic overtone), long decay |
| Departure | A short horn | Two detuned saw tones through a lowpass, 0.6 s |
| Postcard sent | Paper + stamp | Paper slide then stamp thunk |
| Train ride ambience (optional) | Rumble and wheel-joint "ta-dam ta-dam" | Looping lowpassed brown noise + periodic double clicks, very low. `ambience("train")` in `fx.js`, started by a session with `ride: true` |
| Café / station beds (optional) | Murmur and cups; a big hall and a distant chime | Band-limited brown noise plus sparse pings. Set per episode (`ambience`) or per node |
| Ducking | Beds drop to about a third while German speech plays | `speak()` ducks on mp3 `play`/`ended` and on `SpeechSynthesisUtterance` `onstart`/`onend` |
| Correct / wrong (later, app-wide) | A small bell / a soft wooden tock instead of a buzzer | Keeps feedback clear without the arcade feel |

Rules:

- **Two switches:** sound effects (existing) and ambience (new, off by default).
- **Duck under speech:** ambience drops while German audio plays, so listening isn't harder.
- **Short and quiet:** cues under ~400 ms and well below speech volume, except the arrival gong.
- **Reduced motion is not reduced sound**, but every cue is optional and nothing carries meaning by sound alone.
- Later, per-city ambience flavour: a tram bell in Wien, church bells in Zürich, a ship's horn in Hamburg.

## Phases

| Phase | Scope | Who |
|---|---|---|
| 1 (this branch) | Design doc. Journey engine (route, days, money, travel, work shifts), scene player (lines, choices, items, questions, postcards), passport stamps, suitcase, postcard album, Home entry, mistake diary, journey sound cues (stamp, paper, ticket, gong, horn), journey and story texts in `npm run audio:gen`. Content: Prolog, Berlin, Hamburg, Leipzig. | Done |
| 2 | Episodes for the remaining cities, a country at a time, plus their items | Done, except the finale |
| 2b | The Konstanz finale: Hedda in person, her reaction to your cards, two endings, a new journey that keeps the old one as a record | Done |
| 3 | Painted postcard fronts and backdrops from paint-generator | Issue |
| 4 | Ambience (train, café, station), the ambience switch, ducking under speech, app-wide gentler feedback sounds | Issue |
| 5 | Telegrams and the weekly Fahrplan | Issue |
| 6 | An illustrated route map of the journey | Issue |

## Content format

Episodes live in `src/data/journey/`. A scene is a list of nodes:

| Node | Meaning |
|---|---|
| `{ say: "…" }` | Narration (English at A1, German from A2) |
| `{ who, de, en }` | A line of dialogue (tap for English) |
| `{ choose: [{ de, en, ok, why?, go?, effect? }] }` | What you say. `ok: false` options show `why` and may branch with `go` |
| `{ item: "id" }` | Hand the player an item and open it |
| `{ ask: { q, o, a, x? } }` | A comprehension question (about the scene or an item) |
| `{ effect: { days?, money? }, note? }` | Change the clock or the fund, with a line saying why |
| `{ postcard: { to, slots: [[options…], …] } }` | Write the city's postcard by choosing one phrase per slot |
| `{ go: "scene" }` | Jump to another scene |
| `{ if: "cond", go: "scene" }` | Jump when the condition holds, otherwise carry on with the next node. Conditions: `onTime` (arrived by day 80), `late`, `item:<id>` (the suitcase holds that item). Tests walk both branches, so each path still needs exactly one postcard. |
| `{ ambience: "cafe" }` | Switch the ambience bed (`train`, `cafe`, `station`, or `null` for none) from here on. An episode can also set `ambience` at its top level to start with a bed. Only heard with Sound and Ambience on |
| `{ recall: { n } }` | Hedda reads back lines from up to `n` of the postcards the player wrote (the first line after the greeting, spread over the journey). Used in the finale |

Items live in `src/data/journey/items.js` as `{ id, kind, title, from?, lines: [{ de, en, price?, total? }] }`, where `kind` is `receipt`, `menu`, `ticket`, `announcement`, `newspaper`, `lyrics`, `letter` or `sign`. Tests in `src/data/journey/journey.test.js` check that every jump, item and city reference resolves, that wrong options explain themselves, and that every path through an episode ends in exactly one postcard.

### Writing an episode

- One file per city in `src/data/journey/<city>.js`, registered in `src/data/journey/index.js`. Copy `berlin.js`.
- Use the city's unit vocabulary (`CITIES[city].unit` in `route.js`) and stay at the city's CEFR level. Narration is English for A1 cities and German from A2.
- 2–4 choices and 3–6 questions per episode, at least one item, and one postcard of 4–5 slots at the end. Wrong options are mistakes a learner really makes (register, false friends, case, word order), and their `why` says the rule in one or two sentences.
- Recurring characters: Hedda (letters only), Milo (a student from Graz, travelling the same way), Greta (Hamburg). Never refer to the player with a gendered word.
- Items are invented, never real menus or articles. Real places are fine; businesses are fictional.

## Code map

| File | What |
|---|---|
| `src/data/journey/route.js` | Cities, countries, trains, legs, the journey constants |
| `src/data/journey/*.js` | Episodes and items |
| `src/lib/journey.js` | Pure journey rules (depart, arrive, work, effects, episodes) |
| `src/lib/mistakes.js` | Mistake classification, the log and its summary |
| `src/screens/Journey.js` | Intro, hub, episode player, postcard writer, departures board, rides, passport, album, suitcase |
| `src/screens/Notebook.js` | The mistake diary |
| `src/components/paper.js` | Ink stamps, postcards, tickets, item documents |
| `src/styles/journey.css` | All of the above |
| `src/lib/fx.js` | `stamp`, `paper`, `ticket`, `gong`, `horn`, `postcard` cues |
| `src/lib/merge.js` | Cloud sync: the newer journey wins; finished journeys (`journeyLog`) and mistake logs are unioned |
