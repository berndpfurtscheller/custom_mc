import { useState } from "react";
import { importDeck } from "../lib/store";
import { href } from "../lib/router";

export default function Import() {
  const [text, setText] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  const submit = async (raw: string) => {
    setBusy(true);
    setErrors([]);
    try {
      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch (e) {
        setErrors([`Not valid JSON: ${(e as Error).message}`]);
        return;
      }
      const errs = await importDeck(data);
      if (errs.length) setErrors(errs);
      else location.hash = href.deck((data as { id: string }).id);
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    const raw = await file.text();
    setText(raw);
    await submit(raw);
  };

  return (
    <>
      <p className="crumb">
        <a href={href.home()}>← All decks</a>
      </p>
      <h1>Import a deck</h1>
      <p className="muted">
        Choose a deck JSON file or paste its contents. A deck with the same id replaces the existing one.
      </p>

      <label className="button file">
        Choose file…
        <input type="file" accept=".json,application/json" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder='{"formatVersion": 1, "id": "…", …}'
        rows={10}
        spellCheck={false}
      />
      <div className="actions">
        <button className="button primary" disabled={!text.trim() || busy} onClick={() => submit(text)}>
          Import
        </button>
      </div>

      {errors.length > 0 && (
        <div className="verdict wrong">
          <strong>This deck can't be imported:</strong>
          <ul className="errors">
            {errors.slice(0, 30).map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
          {errors.length > 30 && <p className="small">…and {errors.length - 30} more.</p>}
        </div>
      )}
    </>
  );
}
