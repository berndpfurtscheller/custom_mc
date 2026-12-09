import type { Deck, Question } from "../src/types";
export function validateDeck(deck: unknown): string[];
export function isAnswerCorrect(question: Question, tickedOptionIds: Iterable<string>): boolean;
export type { Deck };
