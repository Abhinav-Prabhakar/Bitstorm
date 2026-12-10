export type Difficulty = "Easy" | "Medium" | "Hard";

export interface Question {
  id: string;
  subject: string;
  topic: string;
  source: string;
  difficulty?: Difficulty;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  solution: string;
}

export interface Attempt {
  selected: number | null;
  correct: boolean;
  timeSec: number;
  at: number;
  tries: number;
  flagged: boolean;
  bookmarked: boolean;
  mastered: boolean;
}

export interface DayStat {
  answered: number;
  correct: number;
  secs: number;
}

export interface MockResult {
  id: string;
  date: number;
  mode: string;
  title: string;
  score: number;
  maxScore: number;
  correct: number;
  wrong: number;
  skipped: number;
  durationSec: number;
}

export type StatusFilter =
  | "all"
  | "unattempted"
  | "wrong"
  | "flagged"
  | "bookmarked";

export interface FiltersState {
  subject: string;
  topic: string;
  difficulty: string;
  status: StatusFilter;
  search: string;
  shuffle: boolean;
}

export const ALL = "All";

export const DEFAULT_FILTERS: FiltersState = {
  subject: ALL,
  topic: ALL,
  difficulty: ALL,
  status: "all",
  search: "",
  shuffle: false,
};

export const SUBJECT_ORDER = [
  "Physics",
  "Chemistry",
  "Mathematics",
  "Biology",
  "English Proficiency",
  "Logical Reasoning",
] as const;
