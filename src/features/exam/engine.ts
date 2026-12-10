/**
 * Pure mock-exam logic for BITSAT papers.
 * Framework-free: no store, DOM, or React imports.
 *
 * Pattern follows the official BITSAT-2026 brochure: 130 questions in
 * 180 minutes, +3 for a correct answer, -1 for a wrong answer, 0 for a
 * skipped question (max full score 390). Navigation is free across all
 * sections (no section locks) under one global timer.
 *
 * Bonus note (not implemented here): if all 130 are answered with time
 * remaining, 12 extra questions are offered (3 each Physics, Chemistry,
 * Mathematics-or-Biology, Logical Reasoning; none in English Proficiency).
 * See EXTRA_QUESTIONS below.
 */

export interface BankQuestion {
  id: string;
  subject: string;
  topic: string;
  source?: string;
  /** Free-form label or level from the bank, e.g. "easy" or 2. */
  difficulty?: string | number;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  solution: string;
}

export type ExamStream = 'PCM' | 'PCB';
export type ExamMode = 'full' | 'sprint' | 'section';

export interface BuildMockPaperOptions {
  mode: ExamMode;
  /** Stream for full mocks. Defaults to 'PCM'. */
  stream?: ExamStream;
  /** Subject for section drills, matched case-insensitively (see canonicalSubject). */
  subject?: string;
  /**
   * Seed for deterministic sampling. When given, sampling uses mulberry32
   * and never Math.random, so the same bank + seed yields the same paper.
   * When omitted, sampling is random on every build.
   */
  seed?: number;
}

/** Config assembled by ExamSetup and passed straight to buildMockPaper. */
export type ExamConfig = BuildMockPaperOptions;

export interface PatternSection {
  name: string;
  subject: string;
  count: number;
}

export const BITSAT_PATTERN = {
  totalQuestions: 130,
  durationMin: 180,
  durationSec: 10800,
  marksCorrect: 3,
  marksWrong: -1,
  extraQuestions: 12,
  PCM: [
    { name: 'Physics', subject: 'Physics', count: 30 },
    { name: 'Chemistry', subject: 'Chemistry', count: 30 },
    { name: 'English Proficiency', subject: 'English Proficiency', count: 10 },
    { name: 'Logical Reasoning', subject: 'Logical Reasoning', count: 20 },
    { name: 'Mathematics', subject: 'Mathematics', count: 40 },
  ],
  PCB: [
    { name: 'Physics', subject: 'Physics', count: 30 },
    { name: 'Chemistry', subject: 'Chemistry', count: 30 },
    { name: 'English Proficiency', subject: 'English Proficiency', count: 10 },
    { name: 'Logical Reasoning', subject: 'Logical Reasoning', count: 20 },
    { name: 'Biology', subject: 'Biology', count: 40 },
  ],
} as const;

/** Bonus questions offered when all 130 are answered early (3 each Physics, Chemistry, Mathematics-or-Biology, Logical Reasoning). Not wired into buildMockPaper yet. */
export const EXTRA_QUESTIONS = 12;

export const MARK_CORRECT = BITSAT_PATTERN.marksCorrect;
export const MARK_WRONG = BITSAT_PATTERN.marksWrong;

export const FULL_DURATION_SEC = BITSAT_PATTERN.durationSec;
export const SPRINT_QUESTION_COUNT = 30;
export const SPRINT_DURATION_SEC = 1800;
export const SECTION_QUESTION_CAP = 30;
export const SECTION_DURATION_SEC = 2160;

export function getPatternSections(
  stream: ExamStream = 'PCM',
): readonly PatternSection[] {
  return BITSAT_PATTERN[stream];
}

export interface MockPaperSection {
  name: string;
  /** Inclusive start index into MockPaper.questions. */
  startIndex: number;
  /** Exclusive end index into MockPaper.questions (slice convention). */
  endIndex: number;
  count: number;
}

export interface MockPaper {
  title: string;
  mode: ExamMode;
  stream?: ExamStream;
  subject?: string;
  seed?: number;
  /** Nominal duration for the mode, even if the bank supplied fewer questions. */
  durationSec: number;
  totalQuestions: number;
  questions: BankQuestion[];
  /** Sections in paper order. Empty sections are omitted. */
  sections: MockPaperSection[];
}

export interface SectionScore {
  name: string;
  /** Number of questions in this section. */
  count: number;
  correct: number;
  wrong: number;
  skipped: number;
  score: number;
  /** Same value as score: the section total in marks (+3/-1/0). */
  total: number;
  maxScore: number;
}

export interface PaperScore {
  /** Total marks. Same value as score. */
  total: number;
  score: number;
  correct: number;
  wrong: number;
  skipped: number;
  maxScore: number;
  bySection: SectionScore[];
}

const CANONICAL_SUBJECT_BY_KEY: Readonly<Record<string, string>> = {
  physics: 'Physics',
  chemistry: 'Chemistry',
  mathematics: 'Mathematics',
  maths: 'Mathematics',
  math: 'Mathematics',
  biology: 'Biology',
  botany: 'Biology',
  zoology: 'Biology',
  'biological science': 'Biology',
  'biological sciences': 'Biology',
  english: 'English Proficiency',
  'english proficiency': 'English Proficiency',
  'english language': 'English Proficiency',
  'logical reasoning': 'Logical Reasoning',
  'logical ability': 'Logical Reasoning',
  reasoning: 'Logical Reasoning',
};

/**
 * Maps common bank subject labels to one display name, so "English",
 * "Maths", or "Botany" still land in the right pattern section.
 * Unknown subjects are returned trimmed with whitespace collapsed.
 */
export function canonicalSubject(subject: string): string {
  const key = subject.trim().toLowerCase().replace(/\s+/g, ' ');
  return CANONICAL_SUBJECT_BY_KEY[key] ?? subject.trim().replace(/\s+/g, ' ');
}

function isSameSubject(a: string, b: string): boolean {
  return canonicalSubject(a).toLowerCase() === canonicalSubject(b).toLowerCase();
}

/** mulberry32 PRNG. Returns a function producing numbers in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Fisher-Yates shuffle on a copy. The input is never mutated. */
function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = copy[i] as T;
    copy[i] = copy[j] as T;
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Shuffles a pool and takes up to `count` questions, skipping any id
 * already used in this paper and recording each pick in `used`.
 */
function takeQuestions(
  pool: readonly BankQuestion[],
  count: number,
  rand: () => number,
  used: Set<string>,
): BankQuestion[] {
  const picked: BankQuestion[] = [];
  for (const question of shuffle(pool, rand)) {
    if (picked.length >= count) break;
    if (used.has(question.id)) continue;
    used.add(question.id);
    picked.push(question);
  }
  return picked;
}

function singleSection(name: string, count: number): MockPaperSection[] {
  return count > 0 ? [{ name, startIndex: 0, endIndex: count, count }] : [];
}

/**
 * Builds a paper from a question bank.
 *
 * - full: BITSAT_PATTERN for the stream, sampled per subject in order.
 * - sprint: 30 questions round-robin across the subjects present in the
 *   bank, in one "Sprint" section, 30 minutes.
 * - section: up to 30 questions from one subject, 36 minutes. With no
 *   subject given, up to 30 questions from the whole bank.
 *
 * Sections with no available questions are omitted, durations stay at
 * their nominal mode values, and no question id repeats within a paper.
 */
export function buildMockPaper(
  bank: readonly BankQuestion[],
  opts: BuildMockPaperOptions,
): MockPaper {
  const rand =
    opts.seed !== undefined ? mulberry32(opts.seed) : () => Math.random();
  const used = new Set<string>();

  if (opts.mode === 'sprint') {
    // Group by canonical subject, preserving first-appearance order.
    const groups = new Map<string, BankQuestion[]>();
    for (const question of bank) {
      const key = canonicalSubject(question.subject).toLowerCase();
      const group = groups.get(key);
      if (group) {
        group.push(question);
      } else {
        groups.set(key, [question]);
      }
    }
    const shuffledGroups = [...groups.values()].map((group) =>
      shuffle(group, rand),
    );
    const cursors = shuffledGroups.map(() => 0);
    const questions: BankQuestion[] = [];

    while (questions.length < SPRINT_QUESTION_COUNT) {
      let progressed = false;
      for (let g = 0; g < shuffledGroups.length; g += 1) {
        if (questions.length >= SPRINT_QUESTION_COUNT) break;
        const group = shuffledGroups[g];
        if (!group) continue;
        while (cursors[g]! < group.length) {
          const candidate = group[cursors[g]!];
          cursors[g] = cursors[g]! + 1;
          if (!candidate || used.has(candidate.id)) continue;
          used.add(candidate.id);
          questions.push(candidate);
          progressed = true;
          break;
        }
      }
      if (!progressed) break;
    }

    return {
      title: 'Sprint',
      mode: 'sprint',
      seed: opts.seed,
      durationSec: SPRINT_DURATION_SEC,
      totalQuestions: questions.length,
      questions,
      sections: singleSection('Sprint', questions.length),
    };
  }

  if (opts.mode === 'section') {
    const subjectInput = opts.subject?.trim() ? opts.subject.trim() : undefined;
    const pool = subjectInput
      ? bank.filter((q) => isSameSubject(q.subject, subjectInput))
      : [...bank];
    const questions = takeQuestions(pool, SECTION_QUESTION_CAP, rand, used);
    const subject = subjectInput ? canonicalSubject(subjectInput) : undefined;
    const sectionName = subject ?? 'Section drill';

    return {
      title: subject ? `${subject} drill` : 'Section drill',
      mode: 'section',
      subject,
      seed: opts.seed,
      durationSec: SECTION_DURATION_SEC,
      totalQuestions: questions.length,
      questions,
      sections: singleSection(sectionName, questions.length),
    };
  }

  const stream = opts.stream ?? 'PCM';
  const questions: BankQuestion[] = [];
  const sections: MockPaperSection[] = [];

  for (const sectionDef of BITSAT_PATTERN[stream]) {
    const pool = bank.filter((q) => isSameSubject(q.subject, sectionDef.subject));
    const picked = takeQuestions(pool, sectionDef.count, rand, used);
    if (picked.length === 0) continue;
    const startIndex = questions.length;
    questions.push(...picked);
    sections.push({
      name: sectionDef.name,
      startIndex,
      endIndex: startIndex + picked.length,
      count: picked.length,
    });
  }

  return {
    title: `Full mock · ${stream}`,
    mode: 'full',
    stream,
    seed: opts.seed,
    durationSec: FULL_DURATION_SEC,
    totalQuestions: questions.length,
    questions,
    sections,
  };
}

/**
 * Scores a paper at +3 correct, -1 wrong, 0 skipped.
 * A missing answer or explicit null counts as skipped.
 * Sections group by each question's subject, in first-appearance order.
 */
export function scorePaper(
  questions: readonly BankQuestion[],
  answers: Record<string, number | null>,
): PaperScore {
  const bySubject = new Map<string, SectionScore>();
  let correct = 0;
  let wrong = 0;
  let skipped = 0;
  let score = 0;

  for (const question of questions) {
    let section = bySubject.get(question.subject);
    if (!section) {
      section = {
        name: question.subject,
        count: 0,
        correct: 0,
        wrong: 0,
        skipped: 0,
        score: 0,
        total: 0,
        maxScore: 0,
      };
      bySubject.set(question.subject, section);
    }
    section.count += 1;
    section.maxScore += MARK_CORRECT;

    const answer = answers[question.id];
    if (answer === undefined || answer === null) {
      section.skipped += 1;
      skipped += 1;
    } else if (answer === question.correctOptionIndex) {
      section.correct += 1;
      section.score += MARK_CORRECT;
      correct += 1;
      score += MARK_CORRECT;
    } else {
      section.wrong += 1;
      section.score += MARK_WRONG;
      wrong += 1;
      score += MARK_WRONG;
    }
    section.total = section.score;
  }

  return {
    total: score,
    score,
    correct,
    wrong,
    skipped,
    maxScore: questions.length * MARK_CORRECT,
    bySection: [...bySubject.values()],
  };
}

/** Formats seconds as "02:59:41". Negative or non-finite input clamps to zero. */
export function formatClock(totalSeconds: number): string {
  const safe = Number.isFinite(totalSeconds)
    ? Math.max(0, Math.floor(totalSeconds))
    : 0;
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}
