// Pure deck validation and scoring, shared by the app and the CLI script.
// Rules are documented in docs/deck-format.md.

const SLUG = /^[a-z0-9][a-z0-9_-]*$/;
const OPTION_ID = /^[a-z]$/;
const DIFFICULTIES = ["easy", "medium", "hard"];
const SOURCE_KINDS = ["slides", "script", "notes", "other"];

export function validateDeck(deck) {
  const errors = [];
  const err = (path, msg) => errors.push(`${path}: ${msg}`);
  const isStr = (v) => typeof v === "string" && v.trim().length > 0;
  const allowOnly = (obj, path, keys) => {
    for (const k of Object.keys(obj)) if (!keys.includes(k)) err(path, `unknown field "${k}"`);
  };

  if (typeof deck !== "object" || deck === null || Array.isArray(deck)) {
    return ["deck: must be a JSON object"];
  }
  allowOnly(deck, "deck", ["formatVersion", "id", "course", "title", "description", "language", "createdAt", "sources", "questions"]);
  if (deck.formatVersion !== 1) err("formatVersion", "must be 1");
  if (!isStr(deck.id) || !SLUG.test(deck.id)) err("id", "must be lowercase letters, digits, - or _");
  if (!isStr(deck.course)) err("course", "required");
  if (!isStr(deck.title)) err("title", "required");

  const sourceIds = new Set();
  if (deck.sources !== undefined) {
    if (!Array.isArray(deck.sources)) err("sources", "must be an array");
    else deck.sources.forEach((s, i) => {
      const p = `sources[${i}]`;
      allowOnly(s, p, ["id", "title", "kind"]);
      if (!isStr(s.id) || !SLUG.test(s.id)) err(`${p}.id`, "invalid id");
      else if (sourceIds.has(s.id)) err(`${p}.id`, `duplicate "${s.id}"`);
      else sourceIds.add(s.id);
      if (!isStr(s.title)) err(`${p}.title`, "required");
      if (s.kind !== undefined && !SOURCE_KINDS.includes(s.kind)) err(`${p}.kind`, `must be one of ${SOURCE_KINDS.join(", ")}`);
    });
  }

  if (!Array.isArray(deck.questions) || deck.questions.length === 0) {
    err("questions", "must be a non-empty array");
    return errors;
  }
  const qIds = new Set();
  deck.questions.forEach((q, i) => {
    const p = `questions[${i}]`;
    allowOnly(q, p, ["id", "topic", "prompt", "options", "explanation", "source", "difficulty", "tags"]);
    if (!isStr(q.id) || !SLUG.test(q.id)) err(`${p}.id`, "invalid id");
    else if (qIds.has(q.id)) err(`${p}.id`, `duplicate "${q.id}"`);
    else qIds.add(q.id);
    if (!isStr(q.prompt)) err(`${p}.prompt`, "required");
    if (q.difficulty !== undefined && !DIFFICULTIES.includes(q.difficulty)) err(`${p}.difficulty`, `must be one of ${DIFFICULTIES.join(", ")}`);
    if (q.tags !== undefined && !(Array.isArray(q.tags) && q.tags.every((t) => typeof t === "string"))) err(`${p}.tags`, "must be an array of strings");
    if (q.source !== undefined) {
      if (!isStr(q.source.ref)) err(`${p}.source.ref`, "required");
      else if (!sourceIds.has(q.source.ref)) err(`${p}.source.ref`, `"${q.source.ref}" is not listed in sources`);
    }
    if (!Array.isArray(q.options) || q.options.length === 0) {
      err(`${p}.options`, "must have at least one option");
      return;
    }
    const oIds = new Set();
    q.options.forEach((o, j) => {
      const op = `${p}.options[${j}]`;
      allowOnly(o, op, ["id", "text", "correct", "explanation"]);
      if (!isStr(o.id) || !OPTION_ID.test(o.id)) err(`${op}.id`, "must be a single lowercase letter");
      else if (oIds.has(o.id)) err(`${op}.id`, `duplicate "${o.id}"`);
      else oIds.add(o.id);
      if (!isStr(o.text)) err(`${op}.text`, "required");
      if (typeof o.correct !== "boolean") err(`${op}.correct`, "must be true or false");
      if (!isStr(o.explanation)) err(`${op}.explanation`, "required");
    });
  });
  return errors;
}

// All or nothing: a question counts only if the ticked set equals the correct set.
export function isAnswerCorrect(question, tickedOptionIds) {
  const ticked = new Set(tickedOptionIds);
  return question.options.every((o) => o.correct === ticked.has(o.id));
}
