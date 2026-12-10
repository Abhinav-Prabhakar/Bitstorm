"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  CircleCheck,
  Flag,
  Lightbulb,
  X,
  XCircle,
} from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { getAllQuestions } from "@/lib/bank";
import { computeStats } from "@/lib/stats";
import type { Question } from "@/lib/types";
import { LatexRenderer } from "@/components/LatexRenderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];
type Tab = "mistakes" | "flagged" | "bookmarked";

function RetryCard({
  question,
  isMistake,
  open,
  onToggle,
}: {
  question: Question;
  isMistake: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const answer = usePracticeStore((s) => s.answer);
  const markMastered = usePracticeStore((s) => s.markMastered);
  const toggleFlag = usePracticeStore((s) => s.toggleFlag);
  const toggleBookmark = usePracticeStore((s) => s.toggleBookmark);
  const attempt = usePracticeStore((s) => s.attempts[question.id]);
  const [retryPick, setRetryPick] = useState<number | null>(null);
  const [showSolution, setShowSolution] = useState(false);

  const retried = retryPick !== null;
  const retryCorrect = retried && retryPick === question.correctOptionIndex;

  return (
    <article className="rounded-2xl border border-border bg-card">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-14 w-full items-center gap-3 px-5 py-3 text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <Badge className="bg-[#1f6b3a] text-white">{question.subject}</Badge>
            <Badge variant="secondary">{question.topic}</Badge>
            {attempt?.flagged && (
              <Badge className="bg-amber-500/15 text-amber-700 dark:text-amber-300">
                <Flag /> Flagged
              </Badge>
            )}
            {attempt?.bookmarked && (
              <Badge className="bg-[#1f6b3a]/10 text-[#1f6b3a] dark:text-[#4ade80]">
                <Bookmark /> Bookmarked
              </Badge>
            )}
          </span>
          <span className="mt-1.5 block truncate text-[15px] font-medium">
            {question.questionText
              .replace(/\$\$[\s\S]*?\$\$/, " ")
              .replace(/\$/g, "")
              .replace(/\\[a-zA-Z]+/g, "")
              .replace(/[{}\\]/g, "")
              .replace(/\s+/g, " ")
              .trim()
              .slice(0, 110)}
            {question.questionText.length > 110 ? "…" : ""}
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="border-t border-border px-5 py-5">
          <div className="text-[16px] leading-8 font-medium">
            <LatexRenderer content={question.questionText} />
          </div>

          <div className="mt-4 grid gap-2.5" role="group" aria-label="Retry options">
            {question.options.map((option, i) => {
              const isAnswer = i === question.correctOptionIndex;
              const isPick = retryPick === i;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={retried}
                  onClick={() => {
                    setRetryPick(i);
                    answer(question.id, i, 0);
                  }}
                  aria-pressed={isPick}
                  className={cn(
                    "flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[15px] leading-6 transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                    !retried &&
                      "border-border hover:-translate-y-px hover:border-[#1f6b3a]",
                    retried && isAnswer && "border-[#1f6b3a] bg-[#1f6b3a]/10",
                    retried && isPick && !isAnswer && "border-red-500 bg-red-500/10",
                    retried && !isAnswer && !isPick && "border-border text-muted-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-sm",
                      retried && isAnswer
                        ? "bg-[#1f6b3a] text-white"
                        : retried && isPick
                          ? "bg-red-600 text-white"
                          : "bg-muted text-muted-foreground",
                    )}
                  >
                    {LETTERS[i]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <LatexRenderer content={option} />
                  </span>
                  {retried && isAnswer && (
                    <Check className="size-5 shrink-0 text-[#1f6b3a] dark:text-[#4ade80]" />
                  )}
                  {retried && isPick && !isAnswer && (
                    <X className="size-5 shrink-0 text-red-600" />
                  )}
                </button>
              );
            })}
          </div>

          {retried && (
            <p
              role="status"
              className={cn(
                "mt-4 text-sm font-medium",
                retryCorrect
                  ? "text-[#1f6b3a] dark:text-[#4ade80]"
                  : "text-red-700 dark:text-red-400",
              )}
            >
              {retryCorrect
                ? "Right this time. Mark it mastered once it sticks."
                : `Still ${LETTERS[retryPick] ?? ""} — the answer is ${LETTERS[question.correctOptionIndex]}. Read the solution, then try again tomorrow.`}
            </p>
          )}

          {showSolution && question.solution && (
            <div className="mt-4 rounded-xl border border-[#1f6b3a]/30 bg-muted/60 px-4 py-3.5 text-[15px] leading-7">
              <LatexRenderer content={question.solution} />
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            {isMistake && retryCorrect && (
              <Button
                type="button"
                onClick={() => markMastered(question.id, true)}
                className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
              >
                <CircleCheck className="size-4" /> Mark mastered
              </Button>
            )}
            {isMistake && attempt?.mastered && (
              <span className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#1f6b3a] dark:text-[#4ade80]">
                <CircleCheck className="size-4" /> Mastered — out of the book
              </span>
            )}
            {question.solution && (
              <Button
                type="button"
                variant="outline"
                className="group min-h-11 gap-0 px-3 transition-all"
                onClick={() => setShowSolution((v) => !v)}
                aria-expanded={showSolution}
                aria-label={showSolution ? "Hide solution" : "Show solution"}
                title={showSolution ? "Hide solution" : "Show solution"}
              >
                <Lightbulb className="size-4 shrink-0" />
                <span className="hidden max-w-0 overflow-hidden whitespace-nowrap opacity-0 transition-all duration-200 group-hover:ml-2 group-hover:max-w-32 group-hover:opacity-100 group-focus-within:ml-2 group-focus-within:max-w-32 group-focus-within:opacity-100 sm:inline-block">
                  {showSolution ? "Hide solution" : "Show solution"}
                </span>
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => toggleFlag(question.id)}
              aria-pressed={!!attempt?.flagged}
            >
              <Flag className="size-4" />
              {attempt?.flagged ? "Unflag" : "Flag it"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              onClick={() => toggleBookmark(question.id)}
              aria-pressed={!!attempt?.bookmarked}
            >
              <Bookmark className="size-4" />
              {attempt?.bookmarked ? "Remove bookmark" : "Bookmark"}
            </Button>
            {retried && (
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={() => setRetryPick(null)}
              >
                Retry again
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function MistakesPage() {
  const custom = usePracticeStore((s) => s.customQuestions);
  const attempts = usePracticeStore((s) => s.attempts);
  const questions = useMemo(() => getAllQuestions(custom), [custom]);
  const stats = useMemo(
    () => computeStats(questions, attempts),
    [questions, attempts],
  );
  const [tab, setTab] = useState<Tab>("mistakes");
  const [openId, setOpenId] = useState<string | null>(null);

  const lists: Record<Tab, Question[]> = {
    mistakes: stats.mistakes,
    flagged: stats.flagged,
    bookmarked: stats.bookmarked,
  };
  const list = lists[tab];

  return (
    <div className="wrap max-w-4xl pt-8 pb-16 sm:pt-10">
      <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
        MISTAKE BOOK
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Every miss, kept here on purpose.
      </h1>
      <p className="sr-only">
        Wrong answers collect themselves from practice and mocks. Retry them
        here until each one can be marked mastered.
      </p>

      <div className="mt-8 flex flex-wrap gap-2" role="tablist" aria-label="Mistake book lists">
        {(
          [
            ["mistakes", "Mistakes", stats.mistakes.length, XCircle],
            ["flagged", "Flagged", stats.flagged.length, Flag],
            ["bookmarked", "Bookmarked", stats.bookmarked.length, Bookmark],
          ] as [Tab, string, number, typeof XCircle][]
        ).map(([value, label, count, Icon]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={tab === value}
            onClick={() => {
              setTab(value);
              setOpenId(null);
            }}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              tab === value
                ? "border-[#1f6b3a] bg-[#1f6b3a] text-white"
                : "border-border bg-card hover:border-[#1f6b3a]",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
            <span
              className={cn(
                "rounded-full px-1.5 font-mono text-xs tabular-nums",
                tab === value ? "bg-white/20" : "bg-muted",
              )}
            >
              {count}
            </span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">
            {tab === "mistakes" &&
              (stats.attempted === 0
                ? "No attempts yet"
                : "Clean book — nothing wrong outstanding")}
            {tab === "flagged" && "Nothing flagged"}
            {tab === "bookmarked" && "Nothing bookmarked"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            {tab === "mistakes"
              ? "Answer a set in the studio and any misses will wait for you here."
              : "Flag or bookmark a question in the studio and it lands on this list."}
          </p>
          <Link
            href="/practice"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 font-medium text-white hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Go to the studio <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {list.map((q) => (
            <RetryCard
              key={q.id}
              question={q}
              isMistake={tab === "mistakes"}
              open={openId === q.id}
              onToggle={() =>
                setOpenId((cur) => (cur === q.id ? null : q.id))
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
