import { listDecks } from "../lib/store";
import { href } from "../lib/router";
import { useAsync } from "../lib/useAsync";
import type { DeckEntry } from "../types";

export default function Home() {
  const entries = useAsync(listDecks, []);
  if (!entries) return <p className="muted">Loading…</p>;
  if (entries.length === 0)
    return (
      <div className="empty">
        <h1>No decks yet</h1>
        <p>
          <a href={href.import()}>Import a deck</a> to get started.
        </p>
      </div>
    );

  const byCourse = new Map<string, DeckEntry[]>();
  for (const e of entries) {
    const list = byCourse.get(e.deck.course) ?? [];
    list.push(e);
    byCourse.set(e.deck.course, list);
  }

  return (
    <>
      <h1>Your courses</h1>
      {[...byCourse.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([course, decks]) => (
          <section key={course} className="course">
            <h2>{course}</h2>
            <ul className="deck-list">
              {decks.map(({ deck, origin }) => (
                <li key={deck.id}>
                  <a className="card deck-card" href={href.deck(deck.id)}>
                    <span className="deck-title">{deck.title}</span>
                    <span className="muted small">
                      {deck.questions.length} questions{origin === "imported" ? " · imported" : ""}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
    </>
  );
}
