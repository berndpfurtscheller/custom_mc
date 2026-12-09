# Custom MC learning app: plan

Personal learning app for university exam prep. Claude generates multiple choice questions from course slides and scripts; the app quizzes and explains.

## Decisions so far
- Questions and app UI in English (source material is mixed German/English).
- Each question has 1 or more options; 0 to all can be correct (multi-select, number of correct answers not revealed).
- Each option has its own short explanation, plus a reference to the source slide/page.
- Scoring: all or nothing per question for now (partial credit possible later).
- Used in the browser on PC and phone. Decks in `decks/` are bundled into the site; imported decks and scores are per device.
- Hosting: GitHub Pages from repo `berndpfurtscheller/custom_mc` (public), no backend. Imported decks and scores live in each browser's local storage (changed 2026-12-09 from the earlier Supabase + Vercel plan).
- Bernd commits and manages the repo himself.

## Steps
1. **Deck format** (done): define the JSON format for a deck (course, topic, questions, options, correct flags, per-option explanations, source reference).
2. **First deck** (done): Bernd uploads material from one course, Claude generates 20-30 questions, Bernd reviews difficulty and explanations.
3. **App** (done): browser app for PC and phone. Pick course/deck, answer one question at a time with multi-select, see explanations after checking, score at the end, import page for new decks.
4. **Hosting** (done): GitHub Pages via a GitHub Actions workflow.

## Later ideas
- Repeat wrong answers, progress tracking, timed exam mode, partial-credit scoring.
