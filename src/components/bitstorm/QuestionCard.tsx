"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  Check,
  Clock3,
  Flag,
  Lightbulb,
  X,
} from "lucide-react";
import type { Attempt, Question } from "@/lib/types";
import { LatexRenderer } from "@/components/LatexRenderer";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

function fmtClock(sec: number) {
  const t = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
}

interface Props {
  question: Question;
  attempt?: Attempt;
  paceSec: number;
  onAnswer: (qid: string, option: number, timeSec: number) => void;
  onToggleFlag: (qid: string) => void;
  onToggleBookmark: (qid: string) => void;
}

export function QuestionCard({
  question,
  attempt,
  paceSec,
  onAnswer,
  onToggleFlag,
  onToggleBookmark,
}: Props) {
  const answered = attempt?.selected !== null && attempt?.selected !== undefined;
  const selected = answered ? attempt!.selected : null;
  const [showSolution, setShowSolution] = useState(!!answered);
  const [elapsed, setElapsed] = useState(answered ? attempt!.timeSec : 0);
  const startRef = useRef<number>(Date.now());

  useEffect(() => {
    startRef.current = Date.now();
    if (answered) {
      setElapsed(attempt!.timeSec);
      return;
    }
    setElapsed(0);
    const id = window.setInterval(() => {
      setElapsed((Date.now() - startRef.current) / 1000);
    }, 200);
    return () => window.clearInterval(id);
    // Remount per question (key in parent) keeps this simple and exact.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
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
      if (
        (e.key === " " || e.key === "Spacebar") &&
        target.closest("button, a, [role='radio']")
      )
        return;
      if (["1", "2", "3", "4"].includes(e.key) && !answered) {
        const opt = Number(e.key) - 1;
        onAnswer(question.id, opt, (Date.now() - startRef.current) / 1000);
      } else if (e.key === " ") {
        e.preventDefault();
        setShowSolution((v) => !v);
      } else if (e.key.toLowerCase() === "f") {
        onToggleFlag(question.id);
      } else if (e.key.toLowerCase() === "b") {
        onToggleBookmark(question.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered, onAnswer, onToggleFlag, onToggleBookmark, question.id]);

  const paceState =
    elapsed < paceSec ? "ok" : elapsed < paceSec * 1.5 ? "warn" : "over";
  const isCorrectOpt = (i: number) => answered && i === question.correctOptionIndex;
  const isWrongPick = (i: number) =>
    answered && i === selected && i !== question.correctOptionIndex;

  return (
    <article
      aria-label={`Question: ${question.topic}`}
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-7">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge className="bg-[#1f6b3a] text-white hover:bg-[#1f6b3a]">
            {question.subject}
          </Badge>
          <Badge variant="secondary">{question.topic}</Badge>
          {question.difficulty && (
            <Badge variant="outline">{question.difficulty}</Badge>
          )}
          {attempt?.correct && (
            <Badge className="bg-[#1f6b3a]/15 text-[#1f6b3a] dark:text-[#4ade80]">
              <Check /> Solved
            </Badge>
          )}
          {answered && !attempt!.correct && (
            <Badge
              variant="destructive"
              className="bg-red-600/10 text-red-700 dark:text-red-400"
            >
              <X /> Missed
            </Badge>
          )}
        </div>
        <div
          className={cn(
            "inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 font-mono text-sm tabular-nums",
            paceState === "ok" && "border-border text-muted-foreground",
            paceState === "warn" &&
              "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300",
            paceState === "over" &&
              "border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300",
          )}
          title={`Aim for under ${paceSec} seconds on this question`}
          aria-live="off"
        >
          <Clock3 className="size-4" />
          {fmtClock(elapsed)}
          <span className="text-[11px] opacity-70">/ {fmtClock(paceSec)}</span>
        </div>
      </div>

      <div className="px-5 py-6 sm:px-7">
        <p className="sr-only">{question.source}</p>
        <h2 className="mt-2 text-lg leading-8 font-medium text-pretty sm:text-xl sm:leading-9">
          <LatexRenderer content={question.questionText} />
        </h2>

        <div className="mt-6 grid gap-3" role="group" aria-label="Options">
          {question.options.map((option, i) => {
            const state = isCorrectOpt(i)
              ? "correct"
              : isWrongPick(i)
                ? "wrong"
                : answered
                  ? "dim"
                  : "idle";
            return (
              <button
                key={`${question.id}-${i}`}
                type="button"
                disabled={answered}
                onClick={() =>
                  onAnswer(
                    question.id,
                    i,
                    (Date.now() - startRef.current) / 1000,
                  )
                }
                aria-pressed={selected === i}
                aria-keyshortcuts={String(i + 1)}
                aria-label={`Option ${LETTERS[i]}: choose this answer`}
                className={cn(
                  "group flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-6 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  state === "idle" &&
                    "border-border bg-background hover:-translate-y-px hover:border-[#1f6b3a] hover:shadow-sm",
                  state === "correct" &&
                    "border-[#1f6b3a] bg-[#1f6b3a]/10 text-foreground",
                  state === "wrong" &&
                    "border-red-500 bg-red-500/10 text-foreground",
                  state === "dim" && "border-border text-muted-foreground",
                  answered && "cursor-default",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-sm font-medium",
                    state === "correct" && "bg-[#1f6b3a] text-white",
                    state === "wrong" && "bg-red-600 text-white",
                    state === "idle" &&
                      "bg-muted text-muted-foreground group-hover:bg-[#1f6b3a] group-hover:text-white",
                    state === "dim" && "bg-muted text-muted-foreground",
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">
                  <LatexRenderer content={option} />
                </span>
                {state === "correct" && (
                  <Check className="size-5 shrink-0 text-[#1f6b3a] dark:text-[#4ade80]" />
                )}
                {state === "wrong" && (
                  <X className="size-5 shrink-0 text-red-600" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <p
            className={cn(
              "mt-5 text-sm font-medium",
              attempt!.correct ? "text-[#1f6b3a] dark:text-[#4ade80]" : "text-red-700 dark:text-red-400",
            )}
            role="status"
          >
            {attempt!.correct
              ? `Correct. +3 marks in a real paper — solved in ${fmtClock(elapsed)}.`
              : `Not quite. The correct answer is ${LETTERS[question.correctOptionIndex]}. It is in your mistake book now.`}
          </p>
        )}

        {showSolution && question.solution && (
          <div className="mt-5 rounded-xl border border-[#1f6b3a]/30 bg-muted/60 px-4 py-4">
            <h3 className="flex items-center gap-1.5 font-mono text-[11px] tracking-widest text-muted-foreground">
              <Lightbulb className="size-3.5" /> SOLUTION
            </h3>
            <div className="mt-2 text-[15px] leading-7">
              <LatexRenderer content={question.solution} />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t border-border px-5 py-3.5 sm:px-7">
        <button
          type="button"
          onClick={() => setShowSolution((v) => !v)}
          aria-expanded={showSolution}
          aria-keyshortcuts="Space"
          aria-label={showSolution ? "Hide solution" : "Show solution"}
          title={showSolution ? "Hide solution (Space)" : "Show solution (Space)"}
          className="group inline-flex min-h-11 items-center justify-center gap-0 rounded-md border border-border px-3 text-sm font-medium transition-all hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <Lightbulb className="size-4 shrink-0" />
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-36 group-hover:opacity-100 group-focus-within:ml-2 group-focus-within:max-w-36 group-focus-within:opacity-100 sm:inline-block">
            {showSolution ? "Hide solution" : "Show solution"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onToggleFlag(question.id)}
          aria-pressed={!!attempt?.flagged}
          aria-keyshortcuts="f"
          aria-label={attempt?.flagged ? "Unflag this question" : "Flag this question"}
          title={attempt?.flagged ? "Flagged (F)" : "Flag it (F)"}
          className={cn(
            "group inline-flex min-h-11 items-center justify-center gap-0 rounded-md border px-3 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            attempt?.flagged
              ? "border-amber-500/60 bg-amber-500/10 text-amber-700 dark:text-amber-300"
              : "border-border hover:bg-accent",
          )}
        >
          <Flag className="size-4 shrink-0" />
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-24 group-hover:opacity-100 group-focus-within:ml-2 group-focus-within:max-w-24 group-focus-within:opacity-100 sm:inline-block">
            {attempt?.flagged ? "Flagged" : "Flag it"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onToggleBookmark(question.id)}
          aria-pressed={!!attempt?.bookmarked}
          aria-keyshortcuts="b"
          aria-label={attempt?.bookmarked ? "Remove bookmark" : "Bookmark this question"}
          title={attempt?.bookmarked ? "Bookmarked (B)" : "Bookmark (B)"}
          className={cn(
            "group inline-flex min-h-11 items-center justify-center gap-0 rounded-md border px-3 text-sm font-medium transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            attempt?.bookmarked
              ? "border-[#1f6b3a] bg-[#1f6b3a]/10 text-[#1f6b3a] dark:text-[#4ade80]"
              : "border-border hover:bg-accent",
          )}
        >
          <Bookmark className="size-4 shrink-0" />
          <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-32 group-hover:opacity-100 group-focus-within:ml-2 group-focus-within:max-w-32 group-focus-within:opacity-100 sm:inline-block">
            {attempt?.bookmarked ? "Bookmarked" : "Bookmark"}
          </span>
        </button>
        <span className="ml-auto hidden font-mono text-[11px] text-muted-foreground md:inline">
          1–4 answer · Space solution · F flag · B bookmark
        </span>
      </div>
    </article>
  );
}
