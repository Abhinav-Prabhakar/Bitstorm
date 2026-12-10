import bankJson from "@/data/bank.json";
import type { Question } from "./types";
import { ALL } from "./types";

export const BANK_QUESTIONS: Question[] = bankJson as Question[];

/** Bundled bank + user-imported questions (custom wins on id clash). */
export function getAllQuestions(custom: Question[]): Question[] {
  const seen = new Map<string, Question>();
  for (const q of BANK_QUESTIONS) seen.set(q.id, q);
  for (const q of custom) seen.set(q.id, q);
  return Array.from(seen.values());
}

export function uniqueSorted(values: string[]): string[] {
  return Array.from(new Set(values)).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function topicsFor(questions: Question[], subject: string): string[] {
  const pool =
    subject === ALL
      ? questions
      : questions.filter((q) => q.subject === subject);
  return uniqueSorted(pool.map((q) => q.topic));
}

export function subjectsOf(questions: Question[]): string[] {
  return uniqueSorted(questions.map((q) => q.subject));
}

export function difficultiesOf(questions: Question[]): string[] {
  return uniqueSorted(
    questions.map((q) => q.difficulty ?? "Medium"),
  );
}

/** Validate one imported question object; returns an error string or null. */
export function validateQuestion(raw: unknown): string | null {
  if (typeof raw !== "object" || raw === null)
    return "Question is not an object.";
  const q = raw as Record<string, unknown>;
  for (const field of ["id", "subject", "topic", "questionText", "solution"]) {
    if (typeof q[field] !== "string" || !(q[field] as string).trim())
      return `Missing or empty "${field}".`;
  }
  if (
    !Array.isArray(q.options) ||
    q.options.length !== 4 ||
    q.options.some((o) => typeof o !== "string" || !o.trim())
  )
    return "Each question needs exactly 4 non-empty options.";
  if (
    typeof q.correctOptionIndex !== "number" ||
    q.correctOptionIndex < 0 ||
    q.correctOptionIndex > 3 ||
    !Number.isInteger(q.correctOptionIndex)
  )
    return "correctOptionIndex must be an integer from 0 to 3.";
  return null;
}

export function parseImportedQuestions(raw: unknown): {
  valid: Question[];
  errors: string[];
} {
  const list = Array.isArray(raw) ? raw : [raw];
  const valid: Question[] = [];
  const errors: string[] = [];
  list.forEach((item, i) => {
    const err = validateQuestion(item);
    if (err) {
      errors.push(`Item ${i + 1}: ${err}`);
      return;
    }
    const q = item as Question;
    valid.push({
      ...q,
      source:
        typeof q.source === "string" && q.source.trim()
          ? q.source
          : "Imported",
      difficulty:
        q.difficulty === "Easy" ||
        q.difficulty === "Medium" ||
        q.difficulty === "Hard"
          ? q.difficulty
          : "Medium",
    });
  });
  return { valid, errors };
}
