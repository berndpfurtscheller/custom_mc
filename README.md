# custom_mc

Personal multiple choice learning app for university exam prep. Questions are generated from course slides and scripts, and every answer option comes with an explanation.

## Run it

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build into dist/
npm run validate   # check all decks in decks/ and examples/
```

Needs Node 18 or newer.

## How it works

- Decks are JSON files in `decks/`. Every file there is bundled into the app automatically.
- Decks can also be imported in the app (Import page). Imported decks and results are stored in the browser's local storage, so each device (PC, phone) keeps its own.
- Each question is multi-select (0 to all options can be correct) and is scored all or nothing.
- After each answer you see an explanation for every option. At the end you get a score, a review of your mistakes and "Repeat wrong".
- Keyboard on desktop: 1-9 ticks options, Enter checks / goes to the next question.

## Hosting (GitHub Pages)

`.github/workflows/deploy.yml` validates the decks, builds the app and publishes it to GitHub Pages on every push to `main`.

One-time setup: in the repo on GitHub go to Settings → Pages and set **Source** to **GitHub Actions**. The site is then at `https://<user>.github.io/custom_mc/`.

Note: everything in `decks/` is part of the public site.

## Project layout

- `src/` React + TypeScript app (Vite). `src/lib/store.ts` is the only place that loads and saves data.
- `shared/deck-validation.mjs` deck validation and scoring, used by the app and the CLI.
- `scripts/validate-deck.mjs` CLI validator.
- `docs/deck-format.md` deck format, `schema/deck.schema.json` JSON Schema, `examples/` sample deck.

## Plan

1. Deck format (done)
2. First deck from real course material (done: `decks/aiact-a3-austria.json`)
3. Browser app for PC and phone (done)
4. Hosting on GitHub Pages (done)
