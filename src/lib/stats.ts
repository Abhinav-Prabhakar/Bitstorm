import type { Attempt, DayStat, Question } from "./types";

export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export interface TopicStat {
  subject: string;
  topic: string;
  attempts: number;
  correct: number;
  accuracy: number | null;
}

export interface SubjectStat {
  subject: string;
  total: number;
  attempts: number;
  correct: number;
  accuracy: number | null;
}

export interface computedStats {
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number | null;
  totalSecs: number;
  avgSecs: number | null;
  bySubject: SubjectStat[];
  byTopic: TopicStat[];
  mistakes: Question[];
  flagged: Question[];
  bookmarked: Question[];
  activeQuestions: Question[];
}

export function computeStats(
  questions: Question[],
  attempts: Record<string, Attempt>,
): computedStats {
  const byId = new Map(questions.map((q) => [q.id, q]));
  let correct = 0;
  let wrong = 0;
  let totalSecs = 0;
  const subjectMap = new Map<
    string,
    { total: number; attempts: number; correct: number }
  >();
  const topicMap = new Map<
    string,
    { subject: string; attempts: number; correct: number }
  >();

  for (const q of questions) {
    const s = subjectMap.get(q.subject) ?? {
      total: 0,
      attempts: 0,
      correct: 0,
    };
    s.total += 1;
    subjectMap.set(q.subject, s);
  }

  const mistakes: Question[] = [];
  const flagged: Question[] = [];
  const bookmarked: Question[] = [];

  for (const [qid, a] of Object.entries(attempts)) {
    const q = byId.get(qid);
    if (!q) continue;
    if (a.selected !== null) {
      const s = subjectMap.get(q.subject)!;
      s.attempts += 1;
      if (a.correct) {
        s.correct += 1;
        correct += 1;
      } else {
        wrong += 1;
      }
      totalSecs += a.timeSec;
      const tk = `${q.subject}::${q.topic}`;
      const t = topicMap.get(tk) ?? {
        subject: q.subject,
        attempts: 0,
        correct: 0,
      };
      t.attempts += 1;
      if (a.correct) t.correct += 1;
      topicMap.set(tk, t);
      if (!a.correct && !a.mastered) mistakes.push(q);
    }
    if (a.flagged) flagged.push(q);
    if (a.bookmarked) bookmarked.push(q);
  }

  const attempted = correct + wrong;
  const bySubject: SubjectStat[] = Array.from(subjectMap.entries())
    .map(([subject, s]) => ({
      subject,
      total: s.total,
      attempts: s.attempts,
      correct: s.correct,
      accuracy: s.attempts ? s.correct / s.attempts : null,
    }))
    .sort((x, y) => x.subject.localeCompare(y.subject));

  const byTopic: TopicStat[] = Array.from(topicMap.entries())
    .map(([tk, t]) => ({
      subject: t.subject,
      topic: tk.split("::")[1],
      attempts: t.attempts,
      correct: t.correct,
      accuracy: t.attempts ? t.correct / t.attempts : null,
    }))
    .sort((x, y) => x.subject.localeCompare(y.subject) || x.topic.localeCompare(y.topic));

  return {
    attempted,
    correct,
    wrong,
    accuracy: attempted ? correct / attempted : null,
    totalSecs,
    avgSecs: attempted ? Math.round(totalSecs / attempted) : null,
    bySubject,
    byTopic,
    mistakes,
    flagged,
    bookmarked,
    activeQuestions: questions,
  };
}

/** Consecutive days with at least one answer, ending today or yesterday. */
export function streakDays(history: Record<string, DayStat>): number {
  let streak = 0;
  const cursor = new Date();
  // Start from today; if today is empty, the streak can still count from yesterday.
  if (!history[dayKey(cursor)]?.answered) cursor.setDate(cursor.getDate() - 1);
  while (history[dayKey(cursor)]?.answered) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function lastNDays(
  history: Record<string, DayStat>,
  n: number,
): { date: string; answered: number; correct: number; secs: number }[] {
  const out: { date: string; answered: number; correct: number; secs: number }[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - (n - 1));
  for (let i = 0; i < n; i++) {
    const key = dayKey(cursor);
    const s = history[key];
    out.push({
      date: key,
      answered: s?.answered ?? 0,
      correct: s?.correct ?? 0,
      secs: s?.secs ?? 0,
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return out;
}

/**
 * Rough projection: if the current accuracy held across a full
 * 130-question, +3/−1 paper with everything attempted.
 */
export function projectedScore(
  stats: Pick<computedStats, "attempted" | "correct" | "wrong">,
): number | null {
  if (stats.attempted < 20) return null;
  const pCorrect = stats.correct / stats.attempted;
  const expected = 130 * (3 * pCorrect - 1 * (1 - pCorrect));
  return Math.max(0, Math.round(expected));
}

export function formatDuration(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (m < 60) return r ? `${m}m ${r}s` : `${m}m`;
  const h = Math.floor(m / 60);
  return `${h}h ${m % 60}m`;
}

export function formatClock(sec: number): string {
  const t = Math.max(0, Math.floor(sec));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}
