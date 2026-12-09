// Data access for decks and results.
// Bundled decks come from /decks (built into the site). Imported decks and quiz results
// live in this browser's localStorage, so each device keeps its own.
import type { Deck, DeckEntry, QuizResult } from "../types";
import { validateDeck } from "../../shared/deck-validation.mjs";

const bundledModules = import.meta.glob<Deck>("../../decks/*.json", { eager: true, import: "default" });
const bundled: Deck[] = Object.values(bundledModules);

const IMPORTED_KEY = "custom-mc:imported-decks";
const RESULTS_KEY = "custom-mc:results";

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function listDecks(): Promise<DeckEntry[]> {
  const imported = readJson<Deck[]>(IMPORTED_KEY, []);
  const importedIds = new Set(imported.map((d) => d.id));
  return [
    // An imported deck with the same id overrides the bundled one, so you can test an updated version.
    ...bundled.filter((d) => !importedIds.has(d.id)).map((deck) => ({ deck, origin: "bundled" as const })),
    ...imported.map((deck) => ({ deck, origin: "imported" as const })),
  ];
}

export async function getDeck(id: string): Promise<DeckEntry | undefined> {
  return (await listDecks()).find((e) => e.deck.id === id);
}

/** Validates and stores a deck. Returns validation errors, or an empty array on success. */
export async function importDeck(data: unknown): Promise<string[]> {
  const errors = validateDeck(data);
  if (errors.length) return errors;
  const deck = data as Deck;
  const imported = readJson<Deck[]>(IMPORTED_KEY, []).filter((d) => d.id !== deck.id);
  imported.push(deck);
  writeJson(IMPORTED_KEY, imported);
  return [];
}

export async function deleteImportedDeck(id: string): Promise<void> {
  writeJson(IMPORTED_KEY, readJson<Deck[]>(IMPORTED_KEY, []).filter((d) => d.id !== id));
}

export async function saveResult(result: QuizResult): Promise<void> {
  const all = readJson<QuizResult[]>(RESULTS_KEY, []);
  all.push(result);
  writeJson(RESULTS_KEY, all.slice(-200));
}

export async function lastResult(deckId: string): Promise<QuizResult | undefined> {
  return readJson<QuizResult[]>(RESULTS_KEY, [])
    .filter((r) => r.deckId === deckId)
    .at(-1);
}
