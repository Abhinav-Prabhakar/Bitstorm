"use client";

import { useEffect, useState } from "react";
import { Check, Clock3, RotateCcw, X } from "lucide-react";
import type { Question } from "@/lib/types";
import { LatexRenderer } from "@/components/LatexRenderer";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

/** The hero's live question: a real, answerable slice of the practice studio. */
export function HeroQuestion({ question }: { question: Question }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

  useEffect(() => {
    if (answered) return;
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
      const lower = e.key.toLowerCase();
      const option = ["1", "2", "3", "4"].includes(e.key)
        ? Number(e.key) - 1
        : ["a", "b", "c", "d"].includes(lower)
          ? lower.charCodeAt(0) - "a".charCodeAt(0)
          : null;
      if (option !== null) setPicked(option);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answered]);

  return (
    <div data-ui className="relative overflow-hidden rounded-2xl bg-[#0a0a0a] text-[#f8f8f8] shadow-2xl shadow-black/25 ring-1 ring-black/40">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 sm:px-6">
        <span className="font-mono text-[11px] tracking-widest text-[#939393]">
          PRACTICE · {question.subject.toUpperCase()}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 font-mono text-xs tabular-nums">
          <Clock3 className="size-3.5 text-[#4ade80]" /> 00:42
        </span>
      </div>

      <div className="px-4 py-3 sm:px-6 sm:py-5">
        <p className="text-[15px] leading-5 font-medium text-pretty sm:text-[17px] sm:leading-7">
          <LatexRenderer content={question.questionText} />
        </p>
        <div className="mt-3 grid gap-2" role="group" aria-label="Options">
          {question.options.map((option, i) => {
            const isAnswer = i === question.correctOptionIndex;
            const isPick = i === picked;
            return (
              <button
                key={i}
                type="button"
                disabled={answered}
                onClick={() => setPicked(i)}
                aria-pressed={isPick}
                aria-keyshortcuts={`${i + 1} ${LETTERS[i].toLowerCase()}`}
                aria-label={`Option ${LETTERS[i]}`}
                className={cn(
                  "flex min-h-11 w-full items-center gap-2.5 rounded-lg border px-3.5 py-2 text-left sm:gap-3 sm:py-2.5 text-[15px] transition-all focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none",
                  !answered &&
                    "border-white/15 hover:-translate-y-px hover:border-[#4ade80]",
                  answered && isAnswer && "border-[#2e9e57] bg-[#2e9e57]/15",
                  answered && isPick && !isAnswer && "border-red-500 bg-red-500/15",
                  answered && !isAnswer && !isPick && "border-white/10 opacity-50",
                )}
              >
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-md font-mono text-xs",
                    answered && isAnswer
                      ? "bg-[#2e9e57] text-white"
                      : answered && isPick
                        ? "bg-red-600 text-white"
                        : "bg-white/10 text-[#d4d4d4]",
                  )}
                >
                  {LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1">
                  <LatexRenderer content={option} />
                </span>
                {answered && isAnswer && (
                  <Check className="size-4.5 shrink-0 text-[#4ade80]" />
                )}
                {answered && isPick && !isAnswer && (
                  <X className="size-4.5 shrink-0 text-red-400" />
                )}
              </button>
            );
          })}
        </div>

        {answered && (
          <div
            role="status"
            className={cn(
              "mt-4 flex items-start justify-between gap-3 rounded-lg px-3.5 py-3 text-sm leading-6",
              picked === question.correctOptionIndex
                ? "bg-[#2e9e57]/15 text-[#bbf7d0]"
                : "bg-red-500/15 text-red-200",
            )}
          >
            <span>
              {picked === question.correctOptionIndex
                ? "Correct — +3 marks, solved with time to spare."
                : `Not this one — the answer is ${LETTERS[question.correctOptionIndex]}.`}
            </span>
            <button
              type="button"
              onClick={() => setPicked(null)}
              className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-md px-2 font-medium focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none"
            >
              <RotateCcw className="size-4" /> Retry
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-[#939393] sm:px-6">
        <span>+3 CORRECT · −1 WRONG</span>
        <span>PACE 0:42 / 1:30</span>
      </div>
    </div>
  );
}
