"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Eraser,
  Flag,
  Send,
  Timer,
  Trophy,
} from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { getAllQuestions, subjectsOf } from "@/lib/bank";
import {
  buildMockPaper,
  formatClock,
  scorePaper,
  type BankQuestion,
  type ExamConfig,
  type MockPaper,
} from "@/features/exam/engine";
import { ExamSetup } from "@/features/exam/ExamSetup";
import {
  QuestionPalette,
  type QuestionPaletteStatus,
} from "@/features/exam/QuestionPalette";
import { AccuracyDonut } from "@/features/analytics/charts";
import { LatexRenderer } from "@/components/LatexRenderer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

type Phase = "setup" | "running" | "done";

export default function ExamPage() {
  const custom = usePracticeStore((s) => s.customQuestions);
  const recordMock = usePracticeStore((s) => s.recordMock);
  const bank = useMemo(() => getAllQuestions(custom), [custom]);
  const subjects = useMemo(() => subjectsOf(bank), [bank]);

  const [phase, setPhase] = useState<Phase>("setup");
  const [paper, setPaper] = useState<MockPaper | null>(null);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [times, setTimes] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [endsAt, setEndsAt] = useState<number>(0);
  const [remaining, setRemaining] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const enteredAtRef = useRef<number>(Date.now());
  const recordedRef = useRef(false);
  const indexRef = useRef(0);
  indexRef.current = index;
  const paperRef = useRef<MockPaper | null>(null);
  paperRef.current = paper;
  const answersRef = useRef(answers);
  answersRef.current = answers;
  const timesRef = useRef(times);
  timesRef.current = times;

  const current: BankQuestion | undefined = paper?.questions[index];
  const score = useMemo(
    () => (paper ? scorePaper(paper.questions, answers) : null),
    [paper, answers],
  );

  const bankLimitedNote = useMemo(() => {
    if (!paper) return null;
    const expected =
      paper.mode === "full"
        ? 130
        : paper.mode === "sprint"
          ? Math.min(30, bank.length)
          : Math.min(30, bank.length);
    if (paper.totalQuestions >= expected) return null;
    return `This paper has ${paper.totalQuestions} questions — the bank only holds enough for that many right now. Durations stay at their nominal settings.`;
  }, [paper, bank.length]);

  const settleCurrentTime = useCallback(() => {
    const p = paperRef.current;
    const q = p?.questions[indexRef.current];
    if (!p || !q) return;
    const spent = (Date.now() - enteredAtRef.current) / 1000;
    enteredAtRef.current = Date.now();
    if (spent <= 0) return;
    setTimes((prev) => ({
      ...prev,
      [q.id]: (prev[q.id] ?? 0) + spent,
    }));
  }, []);

  const goto = useCallback(
    (nextIndex: number) => {
      const p = paperRef.current;
      if (!p) return;
      const clamped = Math.max(0, Math.min(p.questions.length - 1, nextIndex));
      if (clamped === indexRef.current) return;
      settleCurrentTime();
      setIndex(clamped);
      enteredAtRef.current = Date.now();
    },
    [settleCurrentTime],
  );

  const finish = useCallback(() => {
    const p = paperRef.current;
    if (!p || recordedRef.current) return;
    settleCurrentTime();
    const finalTimes = { ...timesRef.current };
    const q = p.questions[indexRef.current];
    if (q) {
      const spent = (Date.now() - enteredAtRef.current) / 1000;
      finalTimes[q.id] = (finalTimes[q.id] ?? 0) + spent;
    }
    const result = scorePaper(p.questions, answersRef.current);
    const usedSec = Math.max(
      0,
      Math.round(p.durationSec - Math.max(0, (endsAt - Date.now()) / 1000)),
    );
    recordMock(
      {
        id: `mock-${Date.now()}`,
        date: Date.now(),
        mode: p.mode,
        title: p.title,
        score: result.score,
        maxScore: result.maxScore,
        correct: result.correct,
        wrong: result.wrong,
        skipped: result.skipped,
        durationSec: usedSec,
      },
      p.questions.map((item) => ({
        qid: item.id,
        selected: answersRef.current[item.id] ?? null,
        timeSec: finalTimes[item.id] ?? 0,
      })),
    );
    recordedRef.current = true;
    setTimes(finalTimes);
    setPhase("done");
  }, [endsAt, recordMock, settleCurrentTime]);

  function startExam(config: ExamConfig) {
    const built = buildMockPaper(bank, config);
    setPaper(built);
    setAnswers({});
    setMarked({});
    setTimes({});
    setIndex(0);
    setConfirmSubmit(false);
    setShowReview(false);
    recordedRef.current = false;
    enteredAtRef.current = Date.now();
    setEndsAt(Date.now() + built.durationSec * 1000);
    setRemaining(built.durationSec);
    setPhase("running");
  }

  // Countdown
  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) {
        window.clearInterval(id);
        finish();
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [phase, endsAt, finish]);

  // Mock-exam keyboard controls: answer, move, mark and clear without leaving the palette.
  useEffect(() => {
    if (phase !== "running") return;

    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable ||
        target.closest("dialog")
      )
        return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        goto(indexRef.current + 1);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goto(indexRef.current - 1);
        return;
      }

      const q = paperRef.current?.questions[indexRef.current];
      if (!q) return;
      const lower = e.key.toLowerCase();
      const numberOption = ["1", "2", "3", "4"].includes(e.key)
        ? Number(e.key) - 1
        : null;
      const letterOption = ["a", "b", "c", "d"].includes(lower)
        ? lower.charCodeAt(0) - "a".charCodeAt(0)
        : null;
      const option = numberOption ?? letterOption;

      if (option !== null) {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [q.id]: option }));
      } else if (lower === "m") {
        e.preventDefault();
        setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setAnswers((prev) => ({ ...prev, [q.id]: null }));
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, goto]);

  const paletteSections = useMemo(() => {
    if (!paper) return [];
    return paper.sections.map((s) => ({
      name: s.name,
      startIndex: s.startIndex,
      endIndex: s.endIndex,
      statuses: paper.questions
        .slice(s.startIndex, s.endIndex)
        .map((q): QuestionPaletteStatus => {
          const isAns = answers[q.id] !== undefined && answers[q.id] !== null;
          const isMarked = !!marked[q.id];
          if (isAns && isMarked) return "answered-marked";
          if (isAns) return "answered";
          if (isMarked) return "marked";
          return "unvisited";
        }),
    }));
  }, [paper, answers, marked]);

  const sectionOf = useMemo(() => {
    if (!paper) return "";
    return (
      paper.sections.find(
        (s) => index >= s.startIndex && index < s.endIndex,
      )?.name ?? ""
    );
  }, [paper, index]);

  const answeredCount = useMemo(
    () =>
      Object.values(answers).filter((v) => v !== null && v !== undefined)
        .length,
    [answers],
  );

  if (phase === "setup" || !paper) {
    return (
      <div className="wrap pt-8 pb-16 sm:pt-10">
        <div className="max-w-2xl">
          <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
            MOCK EXAM
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            The whole paper, before the day.
          </h1>
          <p className="sr-only">
            One global clock, free navigation across sections, +3 for a
            correct answer and −1 for a wrong one — exactly as the
            BITSAT-2026 brochure sets it.
          </p>
        </div>
        <div className="mt-8 max-w-3xl">
          <ExamSetup subjects={subjects} onStart={startExam} />
        </div>
        <p className="sr-only">
          Full mocks draw up to 130 questions from the 151-question bank, so
          a PCM paper is complete and a PCB paper is bank-limited until more
          Biology questions land. Wrong answers from a mock go straight to
          your mistake book.
        </p>
      </div>
    );
  }

  if (phase === "done" && score) {
    const pct =
      score.maxScore > 0
        ? Math.round((score.score / score.maxScore) * 100)
        : 0;
    return (
      <div className="wrap pt-8 pb-16 sm:pt-10">
        <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
          RESULT · {paper.title.toUpperCase()}
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          You scored {score.score} of {score.maxScore}.
        </h1>

        <div className="mt-8 grid items-start gap-6 lg:grid-cols-[340px_minmax(0,1fr)]">
          <section
            aria-label="Score summary"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <div className="flex justify-center">
              <AccuracyDonut
                correct={score.correct}
                wrong={score.wrong}
                skipped={score.skipped}
              />
            </div>
            <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[
                ["Correct", score.correct],
                ["Wrong", score.wrong],
                ["Skipped", score.skipped],
              ].map(([label, value]) => (
                <div key={label as string} className="rounded-xl bg-muted/70 px-2 py-3">
                  <dd className="text-xl font-semibold tabular-nums">{value}</dd>
                  <dt className="mt-0.5 text-xs text-muted-foreground">{label}</dt>
                </div>
              ))}
            </dl>
            <p className="mt-4 flex items-start gap-2 text-sm leading-6 text-muted-foreground">
              <Trophy className="mt-0.5 size-4 shrink-0 text-[#1f6b3a]" />
              {pct}% of the marks on this paper. Saved to your analytics and
              mistake book.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowReview((v) => !v)}
                className="min-h-11"
                aria-expanded={showReview}
              >
                {showReview ? "Hide review" : "Review answers"}
              </Button>
              <Button
                type="button"
                onClick={() => setPhase("setup")}
                className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
              >
                New paper
              </Button>
            </div>
          </section>

          <section
            aria-label="Section scores"
            className="rounded-2xl border border-border bg-card p-6"
          >
            <h2 className="text-lg font-semibold">By section</h2>
            <dl className="mt-4 space-y-4">
              {score.bySection.map((s) => (
                <div key={s.name}>
                  <dt className="flex items-baseline justify-between gap-3 text-sm">
                    <span className="font-medium">{s.name}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {s.correct} correct · {s.wrong} wrong · {s.skipped}{" "}
                      skipped ·{" "}
                      <span className="font-semibold text-foreground">
                        {s.score}/{s.maxScore}
                      </span>
                    </span>
                  </dt>
                  <dd className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <span
                      className="block h-full rounded-full bg-[#1f6b3a]"
                      style={{
                        width: `${s.maxScore ? Math.max(0, (s.score / s.maxScore) * 100) : 0}%`,
                      }}
                    />
                  </dd>
                </div>
              ))}
            </dl>

            {showReview && (
              <div className="mt-8 border-t border-border pt-6">
                <h3 className="text-lg font-semibold">Review</h3>
                <ol className="mt-4 space-y-4">
                  {paper.questions.map((q, i) => {
                    const picked = answers[q.id];
                    const isCorrect = picked === q.correctOptionIndex;
                    const status =
                      picked === null || picked === undefined
                        ? "Skipped"
                        : isCorrect
                          ? "Correct"
                          : "Wrong";
                    return (
                      <li
                        key={q.id}
                        className="rounded-xl border border-border p-4"
                      >
                        <p className="font-mono text-[11px] tracking-wider text-muted-foreground">
                          Q{i + 1} · {q.subject} · {q.topic} ·{" "}
                          <span
                            className={cn(
                              status === "Correct" &&
                                "font-semibold text-[#1f6b3a] dark:text-[#4ade80]",
                              status === "Wrong" &&
                                "font-semibold text-red-600 dark:text-red-400",
                            )}
                          >
                            {status.toUpperCase()}
                          </span>
                        </p>
                        <div className="mt-2 text-[15px] leading-7">
                          <LatexRenderer content={q.questionText} />
                        </div>
                        <p className="mt-2 text-sm text-muted-foreground">
                          Your answer:{" "}
                          {picked === null || picked === undefined
                            ? "— (skipped)"
                            : `${LETTERS[picked]}. `}
                          {picked !== null &&
                            picked !== undefined && (
                              <LatexRenderer
                                content={q.options[picked] ?? ""}
                                className="inline [&_p]:inline"
                              />
                            )}
                        </p>
                        {!isCorrect && (
                          <p className="mt-1 text-sm text-muted-foreground">
                            Correct answer: {LETTERS[q.correctOptionIndex]}.{" "}
                            <LatexRenderer
                              content={q.options[q.correctOptionIndex] ?? ""}
                              className="inline [&_p]:inline"
                            />
                          </p>
                        )}
                        {q.solution && (
                          <div className="mt-2 text-sm leading-6 text-muted-foreground">
                            <LatexRenderer content={q.solution} />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}
          </section>
        </div>
      </div>
    );
  }

  // Running exam
  const overtimeWarn = remaining < 300;
  return (
    <div className="wrap pt-6 pb-16">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-xl font-semibold tracking-tight sm:text-2xl">
            {paper.title}
          </h1>
          <p className="font-mono text-xs text-muted-foreground">
            {paper.totalQuestions} QUESTIONS · {sectionOf.toUpperCase()}
          </p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <span
            role="timer"
            aria-label={`Time remaining ${formatClock(remaining)}`}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 font-mono text-base tabular-nums",
              overtimeWarn
                ? "border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-300"
                : "border-border",
            )}
          >
            <Timer className="size-4.5" /> {formatClock(remaining)}
          </span>
          <span className="inline-flex min-h-11 items-center rounded-full border border-border px-4 font-mono text-sm tabular-nums">
            {answeredCount}/{paper.totalQuestions} answered
          </span>
          {confirmSubmit ? (
            <span className="inline-flex items-center gap-2">
              <span className="text-sm font-medium">Submit now?</span>
              <Button
                type="button"
                onClick={finish}
                className="min-h-11 bg-red-600 text-white hover:bg-red-700"
              >
                Submit paper
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => setConfirmSubmit(false)}
              >
                Keep going
              </Button>
            </span>
          ) : (
            <Button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
            >
              <Send className="size-4" /> Submit paper
            </Button>
          )}
        </div>
      </div>

      {bankLimitedNote && (
        <p
          role="note"
          className="mt-4 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-3 text-sm leading-6 text-amber-800 dark:text-amber-200"
        >
          {bankLimitedNote}
        </p>
      )}

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section
          aria-label="Current question"
          className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
        >
          {current && (
            <>
              <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-5 py-3.5 sm:px-7">
                <span className="rounded-md bg-[#1f6b3a] px-2.5 py-1 text-xs font-semibold text-white">
                  Q{index + 1}
                </span>
                <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
                  {current.subject}
                </span>
                <span className="rounded-md bg-muted px-2.5 py-1 text-xs font-medium">
                  {current.topic}
                </span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                  +3 / −1
                </span>
              </div>
              <div className="px-5 py-6 sm:px-7">
                <h2 className="text-lg leading-8 font-medium text-pretty sm:text-xl sm:leading-9">
                  <LatexRenderer content={current.questionText} />
                </h2>
                <div className="mt-6 grid gap-3" role="radiogroup" aria-label="Options">
                  {current.options.map((option, i) => {
                    const isPicked = answers[current.id] === i;
                    return (
                      <button
                        key={`${current.id}-${i}`}
                        type="button"
                        role="radio"
                        aria-checked={isPicked}
                        aria-keyshortcuts={`${i + 1} ${LETTERS[i].toLowerCase()}`}
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [current.id]: i,
                          }))
                        }
                        className={cn(
                          "flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-6 transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                          isPicked
                            ? "border-[#1f6b3a] bg-[#1f6b3a]/10 shadow-sm"
                            : "border-border bg-background hover:-translate-y-px hover:border-[#1f6b3a]",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-sm font-medium",
                            isPicked
                              ? "bg-[#1f6b3a] text-white"
                              : "bg-muted text-muted-foreground",
                          )}
                        >
                          {LETTERS[i]}
                        </span>
                        <span className="min-w-0 flex-1">
                          <LatexRenderer content={option} />
                        </span>
                        {isPicked && (
                          <CircleCheck className="size-5 shrink-0 text-[#1f6b3a] dark:text-[#4ade80]" />
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    aria-pressed={!!marked[current.id]}
                    aria-keyshortcuts="m"
                    onClick={() =>
                      setMarked((prev) => ({
                        ...prev,
                        [current.id]: !prev[current.id],
                      }))
                    }
                    className={cn(
                      "inline-flex min-h-11 items-center gap-2 rounded-md border px-3.5 text-sm font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      marked[current.id]
                        ? "border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                        : "border-border hover:bg-accent",
                    )}
                  >
                    <Flag className="size-4" />
                    {marked[current.id] ? "Marked for review" : "Mark for review"}
                  </button>
                  {answers[current.id] !== undefined &&
                    answers[current.id] !== null && (
                      <button
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => ({
                            ...prev,
                            [current.id]: null,
                          }))
                        }
                        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3.5 text-sm font-medium hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <Eraser className="size-4" /> Clear answer
                      </button>
                    )}
                  <span className="ml-auto hidden font-mono text-[11px] text-muted-foreground xl:inline">
                    1–4 answer · ←/→ move · M mark · ⌫ clear
                  </span>
                  <span className="font-mono text-xs text-muted-foreground tabular-nums xl:ml-3">
                    {formatClock(times[current.id] ?? 0)} on this question
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-border px-5 py-3.5 sm:px-7">
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11"
                  disabled={index <= 0}
                  aria-keyshortcuts="ArrowLeft"
                  onClick={() => goto(index - 1)}
                >
                  <ArrowLeft className="size-4" /> Previous
                </Button>
                <span className="font-mono text-xs text-muted-foreground">
                  {index + 1} / {paper.totalQuestions}
                </span>
                <Button
                  type="button"
                  className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
                  disabled={index >= paper.totalQuestions - 1}
                  aria-keyshortcuts="ArrowRight"
                  onClick={() => goto(index + 1)}
                >
                  Next <ArrowRight className="size-4" />
                </Button>
              </div>
            </>
          )}
        </section>

        <aside className="grid gap-4 lg:sticky lg:top-24">
          <div className="rounded-2xl bg-neutral-900 p-4 text-neutral-50 ring-1 ring-neutral-800">
            <QuestionPalette
              sections={paletteSections}
              currentIndex={index}
              onJump={goto}
            />
          </div>
          <p className="sr-only">
            Free navigation, like the real paper: jump anywhere from the
            palette, change any answer, and submit when the clock — or you —
            says stop.
          </p>
          <Link
            href="/practice"
            className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-[#1f6b3a] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:text-[#4ade80]"
          >
            Back to practice
          </Link>
        </aside>
      </div>
    </div>
  );
}
