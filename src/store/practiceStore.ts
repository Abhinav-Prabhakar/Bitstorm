import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Attempt,
  DayStat,
  FiltersState,
  MockResult,
  Question,
} from "@/lib/types";
import { ALL, DEFAULT_FILTERS } from "@/lib/types";
import { getAllQuestions } from "@/lib/bank";
import { dayKey } from "@/lib/stats";

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  const rnd = mulberry(seed);
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function buildQueue(
  questions: Question[],
  attempts: Record<string, Attempt>,
  filters: FiltersState,
  seed: number,
): string[] {
  const q = filters.search.trim().toLowerCase();
  const filtered = questions.filter((item) => {
    if (filters.subject !== ALL && item.subject !== filters.subject)
      return false;
    if (filters.topic !== ALL && item.topic !== filters.topic) return false;
    if (
      filters.difficulty !== ALL &&
      (item.difficulty ?? "Medium") !== filters.difficulty
    )
      return false;
    const a = attempts[item.id];
    if (filters.status === "unattempted" && a?.selected !== null && a)
      return false;
    if (filters.status === "wrong" && !(a && a.selected !== null && !a.correct))
      return false;
    if (filters.status === "flagged" && !a?.flagged) return false;
    if (filters.status === "bookmarked" && !a?.bookmarked) return false;
    if (q) {
      const hay = `${item.questionText} ${item.topic} ${item.subject} ${item.source}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const ordered = filters.shuffle ? shuffled(filtered, seed) : filtered;
  return ordered.map((item) => item.id);
}

interface PracticeState {
  customQuestions: Question[];
  attempts: Record<string, Attempt>;
  history: Record<string, DayStat>;
  mockResults: MockResult[];
  filters: FiltersState;
  queueIds: string[];
  queueIndex: number;
  queueSeed: number;
  dailyGoal: number;
  paceSec: number;
  targetDate: string;
  theme: "system" | "light" | "dark";

  rebuildQueue: (seed?: number) => void;
  setFilters: (patch: Partial<FiltersState>) => void;
  resetFilters: () => void;
  jumpTo: (index: number) => void;
  next: () => void;
  prev: () => void;
  answer: (qid: string, option: number, timeSec: number) => void;
  toggleFlag: (qid: string) => void;
  toggleBookmark: (qid: string) => void;
  markMastered: (qid: string, mastered: boolean) => void;
  setDailyGoal: (n: number) => void;
  setPaceSec: (n: number) => void;
  setTargetDate: (iso: string) => void;
  setTheme: (t: "system" | "light" | "dark") => void;
  importQuestions: (qs: Question[]) => number;
  clearCustom: () => void;
  recordMock: (
    result: MockResult,
    perQuestion: { qid: string; selected: number | null; timeSec: number }[],
  ) => void;
  resetAll: () => void;
}

function blankAttempt(qid: string, all: Question[]): Attempt | null {
  const q = all.find((x) => x.id === qid);
  if (!q) return null;
  return {
    selected: null,
    correct: false,
    timeSec: 0,
    at: Date.now(),
    tries: 0,
    flagged: false,
    bookmarked: false,
    mastered: false,
  };
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set, get) => ({
      customQuestions: [],
      attempts: {},
      history: {},
      mockResults: [],
      filters: { ...DEFAULT_FILTERS },
      queueIds: [],
      queueIndex: 0,
      queueSeed: 1,
      dailyGoal: 20,
      paceSec: 90,
      targetDate: "",
      theme: "system",

      rebuildQueue: (seed) => {
        const s = get();
        const nextSeed = seed ?? (s.filters.shuffle ? Date.now() : s.queueSeed);
        const all = getAllQuestions(s.customQuestions);
        const queueIds = buildQueue(all, s.attempts, s.filters, nextSeed);
        set({
          queueIds,
          queueIndex: 0,
          queueSeed: nextSeed,
        });
      },

      setFilters: (patch) => {
        set((state) => ({
          filters: { ...state.filters, ...patch },
          queueIndex: 0,
        }));
        get().rebuildQueue();
      },

      resetFilters: () => {
        set({ filters: { ...DEFAULT_FILTERS }, queueIndex: 0 });
        get().rebuildQueue();
      },

      jumpTo: (index) => {
        const { queueIds } = get();
        if (index < 0 || index >= queueIds.length) return;
        set({ queueIndex: index });
      },

      next: () => {
        const { queueIndex, queueIds } = get();
        if (queueIndex < queueIds.length - 1)
          set({ queueIndex: queueIndex + 1 });
      },

      prev: () => {
        const { queueIndex } = get();
        if (queueIndex > 0) set({ queueIndex: queueIndex - 1 });
      },

      answer: (qid, option, timeSec) => {
        const s = get();
        const all = getAllQuestions(s.customQuestions);
        const q = all.find((x) => x.id === qid);
        if (!q) return;
        const prev = s.attempts[qid] ?? blankAttempt(qid, all);
        if (!prev) return;
        const firstAnswerToday =
          prev.selected === null || prev.at < startOfToday();
        const correct = option === q.correctOptionIndex;
        const attempts: Record<string, Attempt> = {
          ...s.attempts,
          [qid]: {
            ...prev,
            selected: option,
            correct,
            timeSec: Math.max(prev.timeSec, Math.round(timeSec)),
            at: Date.now(),
            tries: prev.tries + (prev.selected === option ? 0 : 1),
            mastered: correct && prev.tries > 0 ? prev.mastered : prev.mastered,
          },
        };
        const key = dayKey();
        const day: DayStat = s.history[key] ?? { answered: 0, correct: 0, secs: 0 };
        const updatedDay = firstAnswerToday
          ? {
              answered: day.answered + 1,
              correct: day.correct + (correct ? 1 : 0),
              secs: day.secs + Math.round(timeSec),
            }
          : day;
        set({ attempts, history: { ...s.history, [key]: updatedDay } });
      },

      toggleFlag: (qid) => {
        const s = get();
        const all = getAllQuestions(s.customQuestions);
        const prev = s.attempts[qid] ?? blankAttempt(qid, all);
        if (!prev) return;
        set({
          attempts: {
            ...s.attempts,
            [qid]: { ...prev, flagged: !prev.flagged },
          },
        });
      },

      toggleBookmark: (qid) => {
        const s = get();
        const all = getAllQuestions(s.customQuestions);
        const prev = s.attempts[qid] ?? blankAttempt(qid, all);
        if (!prev) return;
        set({
          attempts: {
            ...s.attempts,
            [qid]: { ...prev, bookmarked: !prev.bookmarked },
          },
        });
      },

      markMastered: (qid, mastered) => {
        const s = get();
        const all = getAllQuestions(s.customQuestions);
        const prev = s.attempts[qid] ?? blankAttempt(qid, all);
        if (!prev) return;
        set({
          attempts: {
            ...s.attempts,
            [qid]: { ...prev, mastered },
          },
        });
      },

      setDailyGoal: (n) =>
        set({ dailyGoal: Math.max(1, Math.min(500, Math.round(n) || 1)) }),
      setPaceSec: (n) =>
        set({ paceSec: Math.max(10, Math.min(1800, Math.round(n) || 90)) }),
      setTargetDate: (iso) => set({ targetDate: iso }),
      setTheme: (t) => set({ theme: t }),

      importQuestions: (qs) => {
        const s = get();
        const existing = new Set(
          getAllQuestions(s.customQuestions).map((q) => q.id),
        );
        const fresh = qs.filter((q) => !existing.has(q.id));
        if (fresh.length)
          set({ customQuestions: [...s.customQuestions, ...fresh] });
        get().rebuildQueue();
        return fresh.length;
      },

      clearCustom: () => {
        set({ customQuestions: [] });
        get().rebuildQueue();
      },

      recordMock: (result, perQuestion) => {
        const s = get();
        const all = getAllQuestions(s.customQuestions);
        const byId = new Map(all.map((q) => [q.id, q]));
        const attempts = { ...s.attempts };
        const key = dayKey();
        const day: DayStat = s.history[key] ?? { answered: 0, correct: 0, secs: 0 };
        let answered = day.answered;
        let correctCount = day.correct;
        let secs = day.secs;
        for (const item of perQuestion) {
          if (item.selected === null) continue;
          const q = byId.get(item.qid);
          if (!q) continue;
          const prev = attempts[item.qid] ?? blankAttempt(item.qid, all);
          if (!prev) continue;
          const isCorrect = item.selected === q.correctOptionIndex;
          attempts[item.qid] = {
            ...prev,
            selected: item.selected,
            correct: isCorrect,
            timeSec: Math.max(prev.timeSec, Math.round(item.timeSec)),
            at: Date.now(),
            tries: prev.tries + 1,
          };
          answered += 1;
          if (isCorrect) correctCount += 1;
          secs += Math.round(item.timeSec);
        }
        set({
          attempts,
          history: {
            ...s.history,
            [key]: { answered, correct: correctCount, secs },
          },
          mockResults: [result, ...s.mockResults].slice(0, 50),
        });
      },

      resetAll: () => {
        set({
          customQuestions: [],
          attempts: {},
          history: {},
          mockResults: [],
          filters: { ...DEFAULT_FILTERS },
          queueIds: [],
          queueIndex: 0,
          dailyGoal: 20,
          paceSec: 90,
          targetDate: "",
        });
        get().rebuildQueue();
      },
    }),
    {
      name: "bitsat-practice-storage",
      version: 2,
      partialize: (state) => ({
        customQuestions: state.customQuestions,
        attempts: state.attempts,
        history: state.history,
        mockResults: state.mockResults,
        filters: state.filters,
        dailyGoal: state.dailyGoal,
        paceSec: state.paceSec,
        targetDate: state.targetDate,
        theme: state.theme,
      }),
      migrate: (persisted: unknown, version: number) => {
        if (version === 2) return persisted as never;
        const old = (persisted ?? {}) as Record<string, unknown>;
        const oldAttempts = (old.questionStates ?? {}) as Record<
          string,
          { selectedOption?: number | null }
        >;
        const attempts: Record<string, Attempt> = {};
        const all = getAllQuestions([]);
        for (const [qid, st] of Object.entries(oldAttempts)) {
          const q = all.find((x) => x.id === qid);
          attempts[qid] = {
            selected: st.selectedOption ?? null,
            correct:
              q !== undefined &&
              st.selectedOption === q.correctOptionIndex,
            timeSec: 0,
            at: Date.now(),
            tries: st.selectedOption == null ? 0 : 1,
            flagged: false,
            bookmarked: false,
            mastered: false,
          };
        }
        const history: Record<string, DayStat> = {};
        if (typeof old.questionsDoneToday === "number") {
          history[dayKey()] = {
            answered: old.questionsDoneToday,
            correct: 0,
            secs: 0,
          };
        }
        const oldFilters = (old.selectedFilters ?? {}) as Record<
          string,
          string | null
        >;
        return {
          customQuestions: [],
          attempts,
          history,
          mockResults: [],
          filters: {
            ...DEFAULT_FILTERS,
            subject: oldFilters.subject ?? ALL,
            topic: oldFilters.topic ?? ALL,
          },
          dailyGoal:
            typeof old.dailyGoal === "number" ? old.dailyGoal : 20,
          paceSec: 90,
          targetDate: "",
          theme: "dark" as const,
        } as never;
      },
    },
  ),
);

function startOfToday(): number {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
