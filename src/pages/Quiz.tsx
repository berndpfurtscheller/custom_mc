import { useEffect, useMemo, useState } from "react";
import { getDeck, lastResult, saveResult } from "../lib/store";
import { href } from "../lib/router";
import { shuffle } from "../lib/shuffle";
import { useAsync } from "../lib/useAsync";
import { isAnswerCorrect } from "../../shared/deck-validation.mjs";
import type { Deck, Question } from "../types";

interface Props {
  deckId: string;
  onlyWrong: boolean;
  shuffled: boolean;
}

export default function Quiz({ deckId, onlyWrong, shuffled }: Props) {
  const data = useAsync(async () => ({ entry: await getDeck(deckId), last: await lastResult(deckId) }), [deckId]);
  if (!data) return <p className="muted">Loading…</p>;
  if (!data.entry)
    return (
      <p>
        Deck not found. <a href={href.home()}>Back</a>
      </p>
    );

  const deck = data.entry.deck;
  let questions = deck.questions;
  if (onlyWrong && data.last) {
    const wrong = new Set(data.last.wrongQuestionIds);
    questions = questions.filter((q) => wrong.has(q.id));
  }
  if (questions.length === 0)
    return (
      <p>
        Nothing to repeat. <a href={href.deck(deck.id)}>Back to deck</a>
      </p>
    );
  return <QuizRun deck={deck} questions={questions} shuffled={shuffled} onlyWrong={onlyWrong} />;
}

interface Answer {
  question: Question;
  ticked: Set<string>;
  correct: boolean;
}

function QuizRun({ deck, questions, shuffled, onlyWrong }: { deck: Deck; questions: Question[]; shuffled: boolean; onlyWrong: boolean }) {
  // Prepare once: question order and option order are fixed for this run.
  const prepared = useMemo(
    () => (shuffled ? shuffle(questions) : questions).map((q) => ({ ...q, options: shuffle(q.options) })),
    [questions, shuffled],
  );
  const [index, setIndex] = useState(0);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const finished = answers.length === prepared.length && index >= prepared.length;

  const question = prepared[index];

  const toggle = (id: string) => {
    if (checked) return;
    setTicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const check = () => {
    if (checked || !question) return;
    setChecked(true);
    setAnswers((a) => [...a, { question, ticked, correct: isAnswerCorrect(question, ticked) }]);
  };

  const next = () => {
    if (!checked) return;
    setIndex((i) => i + 1);
    setTicked(new Set());
    setChecked(false);
  };

  // Save the result once when the run is finished.
  useEffect(() => {
    if (!finished) return;
    // A "repeat wrong" run only saves its own subset; that's fine for "repeat again".
    void saveResult({
      deckId: deck.id,
      finishedAt: new Date().toISOString(),
      total: answers.length,
      correct: answers.filter((a) => a.correct).length,
      wrongQuestionIds: answers.filter((a) => !a.correct).map((a) => a.question.id),
    });
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyboard: 1-9 toggles options, Enter checks / goes to next question.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || !question) return;
      if (e.key === "Enter") {
        e.preventDefault();
        if (checked) next();
        else check();
      } else if (/^[1-9]$/.test(e.key)) {
        const opt = question.options[Number(e.key) - 1];
        if (opt) toggle(opt.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  if (finished) return <Results deck={deck} answers={answers} onlyWrong={onlyWrong} shuffled={shuffled} />;

  const sourceTitle = question.source && deck.sources?.find((s) => s.id === question.source!.ref)?.title;
  const wasCorrect = checked && answers.at(-1)?.correct;

  return (
    <>
      <div className="quiz-head">
        <a href={href.deck(deck.id)} className="small">✕ Stop</a>
        <span className="muted small">
          Question {index + 1} of {prepared.length}
        </span>
      </div>
      <div className="progress" aria-hidden>
        <div style={{ width: `${(100 * index) / prepared.length}%` }} />
      </div>

      {question.topic && <p className="topic">{question.topic}</p>}
      <h2 className="prompt">{question.prompt}</h2>
      <p className="muted small">Select all that apply. It can be none, some, or all.</p>

      <ul className="options">
        {question.options.map((o, i) => {
          const isTicked = ticked.has(o.id);
          const state = !checked ? "" : o.correct === isTicked ? "right" : "wrong";
          return (
            <li key={o.id}>
              <label className={`option ${isTicked ? "ticked" : ""} ${state}`}>
                <input type="checkbox" checked={isTicked} disabled={checked} onChange={() => toggle(o.id)} />
                <span className="option-body">
                  <span className="option-text">
                    <span className="key">{i + 1}</span> {o.text}
                  </span>
                  {checked && (
                    <span className="option-expl">
                      <strong>{o.correct ? "Correct option." : "Incorrect option."}</strong> {o.explanation}
                    </span>
                  )}
                </span>
                {checked && <span className="badge">{state === "right" ? "✓" : "✗"}</span>}
              </label>
            </li>
          );
        })}
      </ul>

      {checked && (
        <div className={`verdict ${wasCorrect ? "right" : "wrong"}`}>
          <strong>{wasCorrect ? "Correct!" : "Not quite."}</strong>
          {question.explanation && <p>{question.explanation}</p>}
          {question.source && (
            <p className="small muted">
              Source: {sourceTitle ?? question.source.ref}
              {question.source.location ? `, ${question.source.location}` : ""}
            </p>
          )}
        </div>
      )}

      <div className="actions sticky">
        {!checked ? (
          <button className="button primary" onClick={check}>Check</button>
        ) : (
          <button className="button primary" onClick={next}>
            {index + 1 < prepared.length ? "Next question" : "See results"}
          </button>
        )}
      </div>
    </>
  );
}

function Results({ deck, answers, onlyWrong, shuffled }: { deck: Deck; answers: Answer[]; onlyWrong: boolean; shuffled: boolean }) {
  const correct = answers.filter((a) => a.correct).length;
  const wrong = answers.filter((a) => !a.correct);
  const pct = Math.round((100 * correct) / answers.length);
  return (
    <>
      <h1>Results</h1>
      <p className="score">
        {correct} / {answers.length} <span className="muted">({pct}%)</span>
      </p>
      <p className="muted">{onlyWrong ? "Repeat of wrong answers" : deck.title}</p>

      <div className="actions">
        {wrong.length > 0 && (
          <a className="button primary" href={href.quiz(deck.id, { onlyWrong: true, shuffled })}>
            Repeat {wrong.length} wrong
          </a>
        )}
        <a className="button" href={href.deck(deck.id)}>Back to deck</a>
      </div>

      {wrong.length > 0 && (
        <>
          <h2>Review</h2>
          <ul className="review">
            {wrong.map(({ question, ticked }) => (
              <li key={question.id} className="card">
                <p className="review-prompt">{question.prompt}</p>
                <ul className="review-options">
                  {question.options.map((o) => {
                    const mistake = o.correct !== ticked.has(o.id);
                    return (
                      <li key={o.id} className={mistake ? "mistake" : ""}>
                        <span className="tag">{o.correct ? "True" : "False"}</span> {o.text}
                        {mistake && <span className="small"> · {o.correct ? "you missed this" : "you ticked this"}</span>}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
