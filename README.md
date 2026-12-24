Project: just-words | Step: 08 | App version: 1.2 | Date: 2026-12-24 | Model: Claude Opus 5.6

# Just Words

For the moments when someone's words hurt you, today or long ago. The main work is old insults, one at a time: find the sentence an insult left behind, make it truer, and see a week later whether that held. Beside it runs a short practice for next time, and one minute with nothing to type right after an insult.

It runs in the browser on Fedora and on an Android phone or tablet, also without internet. Nothing leaves the device. Address: https://just-words.paulatims.workers.dev

Built from the starter app (version 1.0) with the build plan and the content of step 04.

## Try it

```
npm install
npm run dev
```

Open the address it prints. The second address (Network) works on a phone or tablet in the same Wi-Fi.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Opens the app on this computer, for trying things out |
| `npm run check` | Looks for mistakes: types, tests, texts, build. Must pass before anything is handed over |
| `npm run new-version -- "Title" "What changed" "..."` | Gives this update its own number (1.0, 1.1, 1.2 ...) and writes it into What's new |
| `npm run pack` | Makes the zip `delivery/<name>-app_v<number>.zip` |
| `npm run go-live` | Uploads to GitHub and waits until Cloudflare has published it |
| `npm run texts` | Writes `docs/APP_TEXTS.md`, the list of every text in the app (also part of `check`) |
| `npm run e2e` | Clicks through the whole app in a real browser. First `npm run build`; then `CHROME_PATH=/usr/bin/google-chrome npm run e2e` (or the path of Chromium) |
| `npm run icons` | Makes the app icons from `public/icon.svg` |

## What this app adds to the starter

| Part | Where |
|---|---|
| 41 exercises, 13 kinds; some with forms (short, long, in three parts) | `src/content/exercises-old.ts` (1 to 19), `exercises-more.ts` (20 to 41) |
| The exercise box (ten groups), the four ways, the practice order, "something short" | `src/content/exercises.ts` |
| Today's questions (0 to 10, how long it stayed, the signs, one good thing) | `src/content/measures.ts`, `src/pages/Questions.tsx` |
| 28 reading pages and 15 passages | `src/content/reading.ts` |
| "What is this about?" before an exercise | `src/ui/AboutScreen.tsx` |
| Old insults, the ways, the week of rest, the two questions after seven days | `src/engine/insults.ts`, `src/pages/OldInsults.tsx` |
| Which screens an exercise has now, and which of your answers stand above a question | `src/engine/shown.ts` |
| Exercises left in the middle ("Carry on" on Today and in My entries), and the minute, which closes nothing | `carryOn`, `startExercise` and `closeOpen` in `src/data/actions.ts` |
| Small forms inside an exercise: what you type is kept, also without "Save" or "Add" | `setDraft` and `commitDraft` in `src/data/actions.ts` |
| Covered words (grey bars) | `src/engine/covered.ts`, `src/ui/Covered.tsx` |
| A long word gets smaller until it fits | `src/ui/FitWord.tsx` |
| The {brackets} in texts (first name, your sentence, your calm sentence) | `src/engine/tokens.ts` |
| My own words ("Keep this sentence") | `src/pages/OwnWords.tsx` |
| New kinds of steps: `oldlist`, `word`, `beat`, `closing`, `ladder`, `earlier` | `src/ui/steps/word.tsx` |
| The first time (six screens) | `src/pages/First.tsx` |
| The minute on the app icon (long press) | `vite.config.ts` (shortcut), `#/minute` |

A day runs from 4:00 to 3:59. Today's questions appear from the time in Settings (18:00 at first).

## An exercise is a list of steps

Each step is one screen. `src/content/types.ts` explains each kind: `read`, `write` (one field or several), `list`, `choose`, `pick`, `rate` (also several rows), `breathe`, `timer`, `sort`, `talk`, `views`, `plan`, `outside`, `earlier`, `oldlist`, `word`, `beat`, `closing`, `ladder`.

Marks on fields: `covered`, `exact`, `keep`, `saveTo`, `toList`, `deleteOffer`, `prefill`. Marks on steps: `show` (your earlier answers above the question), `onlyAnswers` (those answers without their questions), `sentence` (the sentence the old insult left behind), `fromLast` (starts with the lines of last time), `aloud` (a line that shows only when the app reads aloud), `before` (a line that shows until you press Start). A question can have versions (`ask: ['...', '...']`); the app shows the next one each time the exercise is finished.

## Where things are

```
src/content/    EVERY WORD of the app, and the version list. A test fails if words are written anywhere else
src/data/       what is saved: format, gentle reading, joining two copies, backup, table
src/engine/     logic without screens: exercises, old insults and ways, covered words, brackets, timers
src/state/      data in memory and saving; new versions
src/ui/         menu, buttons, the kinds of steps, "What is this about?", the notes button
src/pages/      every page
src/theme/      tokens.css = colours; base.css = everything else
scripts/        the commands above
tests/  e2e/    tests of the logic (tests/data-v1.0.json and data-v1.1.json hold data that those versions saved); checks in a real browser
```

## Rules that protect your data

- Saved entries must still open after every update. If the format in `src/data/schema.ts` changes, `read.ts` must understand the old one, with a test.
- Never change the `id` of an exercise, a question or a step that is already in use. Entries point to it.
- An entry keeps the question as it was asked. So texts can be improved at any time without changing old entries.

## Notes while you use the app

Settings, "Show the notes button on every page". Then tap the pencil, tap a text, and say what is wrong. All notes are saved as one file for step 07A of the pipeline.

## What the tests protect

41 exercises in 13 kinds, every link between them, no example left over, the same version number everywhere, no text outside `src/content`, no rejected word coming back (`src/content/word-list.json`), data of versions 1.0 and 1.1 still readable, one test for each repaired mistake (`tests/repairs.test.ts` for 1.1, `tests/repairs-1.2.test.ts` for 1.2), joining two devices field by field, covered words, the ways and the week of rest, no page that sticks out sideways, readable colours by day and by night, working without internet. The browser checks also go through the list "How we know it is done" of the build plan.

## New decisions

- 2026-12-21 | 05 | The closing line is "That was then. Today I am older, and I am here."; the app no longer asks for age or birthday month. | I chose it in the chat.
- 2026-12-21 | 05 | "Good to know" is on the Start tab of an exercise, closed, just above the Start button. | You see it before every start.
- 2026-12-21 | 05 | "Later" after the two questions a week later marks the insult as Later; the app does not suggest it until I put it back. | "Later" means the same everywhere.
- 2026-12-21 | 05 | The card "Next step with an old insult" opens the exercise's first page, not the exercise itself. | I see what is coming before an old scene opens.
- 2026-12-21 | 05 | On a phone the menu shows Today, Exercises, My old insults, My own words and "Menu" for all eight pages; on a computer all eight are on the left. | Eight pages do not fit at the bottom of a phone.
- 2026-12-21 | 05 | No note screen at the end of an exercise; a note can be added later in My entries. | The minute must have nothing to type, and one tap less each evening.
- 2026-12-21 | 05 | The minute starts by itself when it opens. | Right after, seconds count.
- 2026-12-21 | 05 | Two texts lost the word "weight": About says "all equally important", and "What I noticed but did not trust" is "To let your own view of what happened count again." | "Weight" is on the list of words the app avoids.
- 2026-12-21 | 05 | The third typeface in "Change how the word looks" is a handwriting-style one, not a rounded one. | Android phones have no rounded typeface for sure.
- 2026-12-21 | 05 | "Talk to myself by name" also changes its question when no first name is saved. | The versions must change with or without a name.
- 2026-12-21 | 05 | A word in a note stays readable inside the note field where you edit it; it is covered everywhere else. | A field you type in cannot show a grey bar.
