import { useState } from "react";
import { deleteImportedDeck, getDeck, lastResult } from "../lib/store";
import { href } from "../lib/router";
import { useAsync } from "../lib/useAsync";

export default function DeckPage({ deckId }: { deckId: string }) {
  const data = useAsync(async () => ({ entry: await getDeck(deckId), last: await lastResult(deckId) }), [deckId]);
  const [shuffled, setShuffled] = useState(true);

  if (!data) return <p className="muted">Loading…</p>;
  const { entry, last } = data;
  if (!entry) return <NotFound />;
  const { deck, origin } = entry;
  const wrongCount = last?.wrongQuestionIds.filter((id) => deck.questions.some((q) => q.id === id)).length ?? 0;

  const remove = async () => {
    if (!window.confirm(`Remove the imported deck "${deck.title}" from this device?`)) return;
    await deleteImportedDeck(deck.id);
    location.hash = href.home();
  };

  return (
    <>
      <p className="crumb">
        <a href={href.home()}>← All decks</a>
      </p>
      <h1>{deck.title}</h1>
      <p className="muted">
        {deck.course} · {deck.questions.length} questions
      </p>
      {deck.description && <p>{deck.description}</p>}

      {last && (
        <p className="card">
          Last attempt: <strong>{last.correct}</strong> of {last.total} correct ({Math.round((100 * last.correct) / last.total)}%)
        </p>
      )}

      <label className="toggle">
        <input type="checkbox" checked={shuffled} onChange={(e) => setShuffled(e.target.checked)} />
        Shuffle question order
      </label>

      <div className="actions">
        <a className="button primary" href={href.quiz(deck.id, { shuffled })}>
          Start all {deck.questions.length} questions
        </a>
        {wrongCount > 0 && (
          <a className="button" href={href.quiz(deck.id, { onlyWrong: true, shuffled })}>
            Repeat {wrongCount} wrong from last attempt
          </a>
        )}
      </div>

      {origin === "imported" && (
        <p className="small">
          <button className="link danger" onClick={remove}>Remove imported deck</button>
        </p>
      )}
    </>
  );
}

function NotFound() {
  return (
    <div className="empty">
      <h1>Deck not found</h1>
      <p>
        <a href={href.home()}>Back to all decks</a>
      </p>
    </div>
  );
}
