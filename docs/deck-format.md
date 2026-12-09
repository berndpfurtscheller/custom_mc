# Deck format (version 1)

A deck is one JSON file with multiple choice questions generated from course material.
The formal definition is `schema/deck.schema.json`; `examples/sample-deck.json` shows every feature.

## Deck

| Field | Required | Meaning |
|---|---|---|
| `formatVersion` | yes | Always `1` for now. |
| `id` | yes | Unique deck id, lowercase, e.g. `stats1-lecture03`. |
| `course` | yes | Course name, e.g. `Statistics 1`. Decks are grouped by this in the app. |
| `title` | yes | Deck title, e.g. `Lecture 3: Probability`. |
| `description` | no | Short note on what the deck covers. |
| `language` | no | Defaults to `en`. Questions are written in English even when the material is German. |
| `createdAt` | no | Date as `YYYY-MM-DD`. |
| `sources` | no | Material the questions came from: `id`, `title`, `kind` (`slides`, `script`, `notes`, `other`). |
| `questions` | yes | At least one question. |

## Question

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | Unique within the deck, e.g. `q01`. Stays the same when the question is edited, so scores keep pointing at it. |
| `prompt` | yes | The question text. |
| `options` | yes | **1 or more** options. **Any number can be correct: none, some, or all.** |
| `explanation` | no | Overall explanation shown after checking, useful when no option is correct. |
| `source` | no | `ref` (an id from `sources`) and `location` such as `slide 12` or `p. 34`. |
| `topic` | no | Sub-topic, e.g. `Independence`. |
| `difficulty` | no | `easy`, `medium` or `hard`. |
| `tags` | no | Free-form labels. |

## Option

| Field | Required | Meaning |
|---|---|---|
| `id` | yes | `a`, `b`, `c`, ... unique within the question. |
| `text` | yes | The answer text. |
| `correct` | yes | `true` or `false`. |
| `explanation` | yes | Why this option is right or wrong. Shown for every option after checking. |

## How the app uses it

- Every question is multi-select: you tick any number of boxes (including none) and press Check. The app never shows how many options are correct.
- Options can be shuffled by the app; ids keep the mapping stable.
- A question with a single option works as a true/false statement: tick it if it's true.
- **Scoring is all or nothing:** a question counts as correct only if exactly the correct options are ticked. Partial credit can be added later without changing the format.

## Checking a deck

```
node scripts/validate-deck.mjs examples/sample-deck.json
```

The script needs Node 18 or newer and no packages. It reports every problem with its location, for example `questions[4].options[2].explanation: required`.
