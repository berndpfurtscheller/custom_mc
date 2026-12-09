#!/usr/bin/env node
// Validates one or more deck files against the rules in docs/deck-format.md.
// Usage: node scripts/validate-deck.mjs decks/*.json
// No dependencies, so it runs anywhere Node 18+ is installed.
import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { validateDeck } from "../shared/deck-validation.mjs";

export { validateDeck };

const isMain = process.argv[1] && realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));
if (isMain) {
  const files = process.argv.slice(2);
  if (files.length === 0) {
    console.error("Usage: node scripts/validate-deck.mjs <deck.json> [...]");
    process.exit(2);
  }
  let failed = false;
  for (const f of files) {
    let deck;
    try { deck = JSON.parse(readFileSync(f, "utf8")); }
    catch (e) { console.error(`✗ ${f}: ${e.message}`); failed = true; continue; }
    const errors = validateDeck(deck);
    if (errors.length) { failed = true; console.error(`✗ ${f}`); errors.forEach((e) => console.error(`  ${e}`)); }
    else console.log(`✓ ${f} (${deck.questions.length} questions)`);
  }
  process.exit(failed ? 1 : 0);
}
