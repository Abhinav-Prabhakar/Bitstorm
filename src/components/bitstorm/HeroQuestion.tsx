"use client";

import { useRef, useState } from "react";
import { Check, Clock3, X } from "lucide-react";
import type { Question } from "@/lib/types";
import { LatexRenderer } from "@/components/LatexRenderer";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

/** The hero's live question: a real, answerable slice of the practice studio. */
export function HeroQuestion({ question }: { question: Question }) {
  const [picked, setPicked] = useState<number | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);

  function onMove(e: React.MouseEvent) {
    const el = frameRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty("--my", `${((e.clientY - r.top) / r.height) * 100}%`);
  }

  const answered = picked !== null;

  return (
    <div
      ref={frameRef}
      onMouseMove={onMove}
      className="spotlight relative overflow-hidden rounded-2xl bg-[#0a0a0a] text-[#f8f8f8] shadow-2xl shadow-black/25 ring-1 ring-black/40"
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <span className="font-mono text-[11px] tracking-widest text-[#939393]">
          PRACTICE · {question.subject.toUpperCase()}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-1 font-mono text-xs tabular-nums">
          <Clock3 className="size-3.5 text-[#4ade80]" /> 00:42
        </span>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <h3 className="text-[17px] leading-7 font-medium text-pretty">
          <LatexRenderer content={question.questionText} />
        </h3>
        <div className="mt-4 grid gap-2" role="group" aria-label="Options">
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
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-lg border px-3.5 py-2.5 text-left text-[15px] transition-all focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none",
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
          <p
            role="status"
            className={cn(
              "mt-4 rounded-lg px-3.5 py-3 text-sm leading-6",
              picked === question.correctOptionIndex
                ? "bg-[#2e9e57]/15 text-[#bbf7d0]"
                : "bg-red-500/15 text-red-200",
            )}
          >
            {picked === question.correctOptionIndex
              ? "Correct — +3 marks, solved with time to spare. This is question 1 of your set."
              : `Not this one — the answer is ${LETTERS[question.correctOptionIndex]}. In the studio, every miss goes to your mistake book.`}
          </p>
        )}
        {!answered && (
          <p className="mt-4 font-mono text-[11px] text-[#939393]">
            TRY IT — PICK AN OPTION
          </p>
        )}
      </div>
    </div>
  );
}
