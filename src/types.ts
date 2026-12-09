export interface DeckOption {
  id: string;
  text: string;
  correct: boolean;
  explanation: string;
}

export interface Question {
  id: string;
  prompt: string;
  options: DeckOption[];
  topic?: string;
  explanation?: string;
  source?: { ref: string; location?: string };
  difficulty?: "easy" | "medium" | "hard";
  tags?: string[];
}

export interface DeckSource {
  id: string;
  title: string;
  kind?: "slides" | "script" | "notes" | "other";
}

export interface Deck {
  formatVersion: 1;
  id: string;
  course: string;
  title: string;
  description?: string;
  language?: string;
  createdAt?: string;
  sources?: DeckSource[];
  questions: Question[];
}

/** Where a deck came from: shipped in the repo's decks/ folder, or imported in the app. */
export type DeckOrigin = "bundled" | "imported";

export interface DeckEntry {
  deck: Deck;
  origin: DeckOrigin;
}

export interface QuizResult {
  deckId: string;
  finishedAt: string;
  total: number;
  correct: number;
  wrongQuestionIds: string[];
}
