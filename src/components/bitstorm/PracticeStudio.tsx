"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Shuffle,
  Target,
  Timer,
} from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import {
  difficultiesOf,
  getAllQuestions,
  subjectsOf,
  topicsFor,
} from "@/lib/bank";
import { ALL, type StatusFilter } from "@/lib/types";
import { dayKey } from "@/lib/stats";
import { QuestionCard } from "./QuestionCard";
import { DataTools } from "./DataTools";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All questions" },
  { value: "unattempted", label: "Not attempted" },
  { value: "wrong", label: "Wrong answers" },
  { value: "flagged", label: "Flagged" },
  { value: "bookmarked", label: "Bookmarked" },
];

function Field({
  id,
  label,
  children,
}: {
  id: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="sr-only">
        {label}
      </Label>
      {children}
    </div>
  );
}

export function PracticeStudio() {
  const searchParams = useSearchParams();
  const custom = usePracticeStore((s) => s.customQuestions);
  const attempts = usePracticeStore((s) => s.attempts);
  const history = usePracticeStore((s) => s.history);
  const filters = usePracticeStore((s) => s.filters);
  const queueIds = usePracticeStore((s) => s.queueIds);
  const queueIndex = usePracticeStore((s) => s.queueIndex);
  const dailyGoal = usePracticeStore((s) => s.dailyGoal);
  const paceSec = usePracticeStore((s) => s.paceSec);
  const targetDate = usePracticeStore((s) => s.targetDate);
  const rebuildQueue = usePracticeStore((s) => s.rebuildQueue);
  const setFilters = usePracticeStore((s) => s.setFilters);
  const resetFilters = usePracticeStore((s) => s.resetFilters);
  const jumpTo = usePracticeStore((s) => s.jumpTo);
  const next = usePracticeStore((s) => s.next);
  const prev = usePracticeStore((s) => s.prev);
  const answer = usePracticeStore((s) => s.answer);
  const toggleFlag = usePracticeStore((s) => s.toggleFlag);
  const toggleBookmark = usePracticeStore((s) => s.toggleBookmark);
  const setDailyGoal = usePracticeStore((s) => s.setDailyGoal);
  const setPaceSec = usePracticeStore((s) => s.setPaceSec);
  const setTargetDate = usePracticeStore((s) => s.setTargetDate);

  const [goalDraft, setGoalDraft] = useState(String(dailyGoal));
  const [paceDraft, setPaceDraft] = useState(String(paceSec));
  const [seeded, setSeeded] = useState(false);

  const allQuestions = useMemo(
    () => getAllQuestions(custom),
    [custom],
  );
  const byId = useMemo(
    () => new Map(allQuestions.map((q) => [q.id, q])),
    [allQuestions],
  );
  const subjects = useMemo(() => subjectsOf(allQuestions), [allQuestions]);
  const topics = useMemo(
    () => topicsFor(allQuestions, filters.subject),
    [allQuestions, filters.subject],
  );
  const difficulties = useMemo(
    () => difficultiesOf(allQuestions),
    [allQuestions],
  );

  const currentId = queueIds[queueIndex];
  const current = currentId ? byId.get(currentId) : undefined;
  const doneToday = history[dayKey()]?.answered ?? 0;
  const goalPct = Math.min(100, Math.round((doneToday / Math.max(1, dailyGoal)) * 100));

  const daysLeft = useMemo(() => {
    if (!targetDate) return null;
    return Math.max(
      0,
      Math.ceil(
        (new Date(`${targetDate}T23:59:59`).getTime() - Date.now()) / 86_400_000,
      ),
    );
  }, [targetDate]);

  useEffect(() => {
    if (!seeded) {
      const subject = searchParams.get("subject");
      if (subject && subjects.includes(subject)) {
        setFilters({ subject, topic: ALL });
      } else {
        rebuildQueue();
      }
      setSeeded(true);
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seeded, searchParams]);

  useEffect(() => {
    setGoalDraft(String(dailyGoal));
  }, [dailyGoal]);
  useEffect(() => {
    setPaceDraft(String(paceSec));
  }, [paceSec]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        t.tagName === "INPUT" ||
        t.tagName === "SELECT" ||
        t.tagName === "TEXTAREA" ||
        t.isContentEditable ||
        t.closest("dialog") ||
        t.closest('[role="combobox"], [role="listbox"]')
      )
        return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const selectCls = "min-h-11 w-full sm:w-[190px]";

  return (
    <div className="wrap pt-8 pb-16 sm:pt-10">
      <div className="max-w-2xl">
        <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
          PRACTICE STUDIO
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          One question at a time, against the clock.
        </h1>
        <p className="sr-only">
          Filter by subject, topic and difficulty, then answer under a pace
          target. Every miss lands in your mistake book.
        </p>
      </div>

      {/* Filters */}
      <section
        aria-label="Question filters"
        className="mt-8 rounded-2xl border border-border bg-card p-5"
      >
        <div className="flex flex-wrap items-end gap-4">
          <Field id="f-subject" label="Subject">
            <Select
              value={filters.subject}
              onValueChange={(v) =>
                setFilters({ subject: v, topic: ALL })
              }
            >
              <SelectTrigger id="f-subject" className={selectCls}>
                <SelectValue placeholder="All subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All subjects</SelectItem>
                {subjects.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="f-topic" label="Topic">
            <Select
              value={filters.topic}
              onValueChange={(v) => setFilters({ topic: v })}
            >
              <SelectTrigger id="f-topic" className={selectCls}>
                <SelectValue placeholder="All topics" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All topics</SelectItem>
                {topics.map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="f-difficulty" label="Difficulty">
            <Select
              value={filters.difficulty}
              onValueChange={(v) => setFilters({ difficulty: v })}
            >
              <SelectTrigger id="f-difficulty" className="min-h-11 w-full sm:w-[160px]">
                <SelectValue placeholder="All levels" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All levels</SelectItem>
                {difficulties.map((d) => (
                  <SelectItem key={d} value={d}>
                    {d}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="f-status" label="Status">
            <Select
              value={filters.status}
              onValueChange={(v) =>
                setFilters({ status: v as StatusFilter })
              }
            >
              <SelectTrigger id="f-status" className="min-h-11 w-full sm:w-[180px]">
                <SelectValue placeholder="All questions" />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          <Field id="f-search" label="Search">
            <Input
              id="f-search"
              value={filters.search}
              onChange={(e) => setFilters({ search: e.target.value })}
              placeholder="Keyword, topic, source…"
              className="min-h-11 w-full sm:w-[210px]"
            />
          </Field>

          <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-border px-3.5 text-sm font-medium hover:bg-accent">
            <input
              type="checkbox"
              className="size-4 accent-[#1f6b3a]"
              checked={filters.shuffle}
              onChange={(e) => setFilters({ shuffle: e.target.checked })}
            />
            <Shuffle className="size-4" /> Shuffle set
          </label>

          <Button
            type="button"
            variant="outline"
            onClick={resetFilters}
            className="min-h-11"
          >
            <RotateCcw className="size-4" /> Reset filters
          </Button>
        </div>
        <p className="mt-4 font-mono text-xs text-muted-foreground" role="status">
          {queueIds.length} question{queueIds.length === 1 ? "" : "s"} in this
          set · {allQuestions.length} in the bank
        </p>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        {/* Question column */}
        <div className="min-w-0">
          {current ? (
            <>
              <QuestionCard
                key={current.id}
                question={current}
                attempt={attempts[current.id]}
                paceSec={paceSec}
                onAnswer={answer}
                onToggleFlag={toggleFlag}
                onToggleBookmark={toggleBookmark}
              />
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={prev}
                  disabled={queueIndex <= 0}
                  className="min-h-11"
                >
                  <ChevronLeft className="size-4" /> Previous
                </Button>
                <div className="min-w-40 flex-1 px-2 sm:max-w-xs">
                  <Progress
                    value={
                      queueIds.length
                        ? ((queueIndex + 1) / queueIds.length) * 100
                        : 0
                    }
                    aria-label={`Question ${queueIndex + 1} of ${queueIds.length}`}
                  />
                  <p className="mt-1.5 text-center font-mono text-xs text-muted-foreground">
                    Question {queueIndex + 1} of {queueIds.length}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={next}
                  disabled={queueIndex >= queueIds.length - 1}
                  className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
                >
                  Next question <ChevronRight className="size-4" />
                </Button>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-border bg-card px-6 py-14 text-center">
              <h2 className="text-xl font-semibold">
                No questions match those filters
              </h2>
              <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
                Loosen the subject, topic or status filter and the set refills
                instantly.
              </p>
              <Button
                type="button"
                onClick={resetFilters}
                className="mt-5 min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
              >
                Reset filters
              </Button>
            </div>
          )}
        </div>

        {/* Rail */}
        <div className="grid gap-4">
          <section
            aria-label="Daily goal"
            className="rounded-2xl border border-border bg-card p-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold">
                <Target className="size-4 text-[#1f6b3a]" /> Daily goal
              </h2>
              <span className="font-mono text-sm tabular-nums">
                {doneToday}/{dailyGoal}
              </span>
            </div>
            <Progress value={goalPct} className="mt-3" aria-label="Daily goal progress" />
            <p className="mt-2 text-sm text-muted-foreground">
              {doneToday >= dailyGoal
                ? "Goal cleared. Anything else today is bonus."
                : `${dailyGoal - doneToday} to go today.`}
            </p>
            <div className="mt-3 flex items-end gap-2">
              <div className="grid flex-1 gap-1.5">
                <Label htmlFor="goal-input" className="text-[13px]">
                  Questions per day
                </Label>
                <Input
                  id="goal-input"
                  type="number"
                  min={1}
                  max={500}
                  className="min-h-11"
                  value={goalDraft}
                  onChange={(e) => setGoalDraft(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setDailyGoal(Number(goalDraft))}
              >
                Save goal
              </Button>
            </div>
          </section>

          <section
            aria-label="Pace target and exam date"
            className="rounded-2xl border border-border bg-card p-5"
          >
            <h2 className="flex items-center gap-2 text-[15px] font-semibold">
              <Timer className="size-4 text-[#1f6b3a]" /> Pace target
            </h2>
            <p className="sr-only">
              The pill on each question turns amber past this and red past
              1.5×. In the real paper you have about 83 seconds per question.
            </p>
            <div className="mt-3 flex items-end gap-2">
              <div className="grid flex-1 gap-1.5">
                <Label htmlFor="pace-input" className="text-[13px]">
                  Seconds per question
                </Label>
                <Input
                  id="pace-input"
                  type="number"
                  min={10}
                  max={1800}
                  className="min-h-11"
                  value={paceDraft}
                  onChange={(e) => setPaceDraft(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setPaceSec(Number(paceDraft))}
              >
                Save pace
              </Button>
            </div>

            <h3 className="mt-5 flex items-center gap-2 text-[15px] font-semibold">
              <CalendarDays className="size-4 text-[#1f6b3a]" /> Exam date
            </h3>
            <div className="mt-2.5 grid gap-1.5">
              <Label htmlFor="exam-date" className="text-[13px]">
                Your BITSAT slot date
              </Label>
              <Input
                id="exam-date"
                type="date"
                className="min-h-11"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
              />
            </div>
            {daysLeft !== null && (
              <p className="mt-2 font-mono text-xs text-muted-foreground" role="status">
                {daysLeft} day{daysLeft === 1 ? "" : "s"} left — at{" "}
                {dailyGoal}/day that is {daysLeft * dailyGoal} more questions.
              </p>
            )}
          </section>

          {queueIds.length > 0 && (
            <section
              aria-label="Question palette"
              className="rounded-2xl border border-border bg-card p-5"
            >
              <h2 className="text-[15px] font-semibold">Jump to a question</h2>
              <div className="mt-3 flex max-h-56 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {queueIds.map((qid, i) => {
                  const a = attempts[qid];
                  const isCurrent = i === queueIndex;
                  return (
                    <button
                      key={qid}
                      type="button"
                      onClick={() => jumpTo(i)}
                      aria-label={`Go to question ${i + 1}${a?.selected != null ? (a.correct ? ", correct" : ", wrong") : ", not attempted"}`}
                      aria-current={isCurrent ? "true" : undefined}
                      className={cn(
                        "flex size-10 items-center justify-center rounded-md font-mono text-xs transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        a?.selected != null && a.correct
                          ? "bg-[#1f6b3a] font-semibold text-white"
                          : a?.selected != null
                            ? "bg-red-600 font-semibold text-white"
                            : "border border-border bg-background hover:border-[#1f6b3a]",
                        a?.flagged && "ring-2 ring-amber-500 ring-offset-1 ring-offset-card",
                        isCurrent && "outline outline-2 outline-offset-2 outline-foreground",
                      )}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
              <p className="sr-only">
                Green is correct, red is wrong, an amber ring means flagged.
                The outlined tile is where you are.
              </p>
            </section>
          )}

          <DataTools />
        </div>
      </div>
    </div>
  );
}
