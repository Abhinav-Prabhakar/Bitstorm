"use client";

import { useRef, useState } from "react";
import { Check, X } from "lucide-react";
import type { Question } from "@/lib/types";
import { LatexRenderer } from "@/components/LatexRenderer";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D"];

export function StackDrain({ questions }: { questions: Question[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const headingRef = useRef<HTMLParagraphElement>(null);

  const current = questions[index];
  const done = index >= questions.length;
  const remaining = questions.length - index;
  const correct =
    picked !== null && current ? picked === current.correctOptionIndex : false;

  function choose(option: number) {
    if (picked !== null) return;
    setPicked(option);
    if (current && option === current.correctOptionIndex) {
      window.setTimeout(() => {
        setPicked(null);
        setIndex((i) => i + 1);
        headingRef.current?.focus();
      }, 900);
    }
  }

  return (
    <div data-ui className="grid items-start gap-4 sm:gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <div aria-hidden className="flex flex-col justify-center gap-2.5">
        <p className="font-mono text-[11px] tracking-widest text-muted-foreground">
          IN THE BOOK · {remaining}
        </p>
        <div className="relative h-28 [--stack-off:14px] sm:h-52 sm:[--stack-off:34px]">
          {questions.map((q, i) => {
            const depth = i - index;
            if (depth < 0) return null;
            return (
              <div
                key={q.id}
                className={cn(
                  "absolute inset-x-0 rounded-xl border border-border bg-card px-4 py-3 shadow-sm transition-all duration-300",
                  depth === 0 && (picked !== null ? (correct ? "translate-x-3 border-[#1f6b3a]/50" : "-translate-x-1") : "translate-x-0"),
                )}
                style={{ top: `calc(var(--stack-off, 14px) * ${depth})`, zIndex: questions.length - depth }}
              >
                <p className="flex items-center gap-2 text-sm font-medium">
                  <span
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center rounded-full text-white",
                      depth === 0 && picked !== null && correct ? "bg-[#1f6b3a]" : depth === 0 && picked !== null ? "bg-red-600" : "bg-neutral-400 dark:bg-neutral-600",
                    )}
                  >
                    {depth === 0 && picked !== null ? (
                      correct ? <Check className="size-3" /> : <X className="size-3" />
                    ) : (
                      <span className="size-1.5 rounded-full bg-white" />
                    )}
                  </span>
                  <span className="truncate">
                    {q.subject} · {q.topic}
                  </span>
                </p>
              </div>
            );
          })}
          {done && (
            <div className="absolute inset-x-0 top-0 rounded-xl border border-[#1f6b3a]/40 bg-[#1f6b3a]/10 px-4 py-6 text-center">
              <p className="font-medium text-[#1f6b3a] dark:text-[#4ade80]">Book cleared</p>
              <p className="mt-1 text-sm text-muted-foreground">Every tile answered right, one by one.</p>
            </div>
          )}
        </div>
        <div className="flex gap-1.5" aria-hidden>
          {questions.map((q, i) => (
            <span
              key={q.id}
              className={cn(
                "h-1.5 flex-1 rounded-full",
                i < index ? "bg-[#1f6b3a]" : i === index ? "bg-amber-500" : "bg-neutral-300 dark:bg-neutral-700",
              )}
            />
          ))}
        </div>
      </div>

      <div>
        {done ? (
          <div className="flex h-full min-h-44 flex-col items-start justify-center">
            <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
              0 LEFT IN THE BOOK
            </p>
            <p className="mt-2 max-w-md text-xl font-medium tracking-tight text-pretty">
              That is the whole loop: miss it, it waits here, retry until it sticks.
            </p>
          </div>
        ) : current ? (
          <>
            <p
              ref={headingRef}
              tabIndex={-1}
              className="text-[15px] leading-6 font-medium text-pretty outline-none sm:text-lg sm:leading-8"
            >
              <LatexRenderer content={current.questionText} />
            </p>
            <div className="mt-4 grid gap-2 sm:gap-2.5" role="radiogroup" aria-label="Mistake book retry demo">
              {current.options.map((option, i) => {
                const isPicked = picked === i;
                const isAnswer = i === current.correctOptionIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    role="radio"
                    aria-checked={isPicked}
                    disabled={picked !== null}
                    onClick={() => choose(i)}
                    className={cn(
                      "flex w-fit max-w-full min-h-11 items-center gap-3 rounded-xl border px-4 py-2 text-left sm:py-3 text-sm leading-6 sm:text-[15px] transition-all focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                      picked === null &&
                        "border-border bg-card hover:-translate-y-px hover:border-[#1f6b3a]/60",
                      isPicked && isAnswer && "border-[#1f6b3a] bg-[#1f6b3a]/10",
                      isPicked && !isAnswer && "border-red-500 bg-red-500/10",
                      picked !== null && isAnswer && !isPicked && "border-[#1f6b3a]/60",
                      picked !== null && !isAnswer && !isPicked && "border-border opacity-60",
                    )}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold",
                        isPicked && isAnswer
                          ? "bg-[#1f6b3a] text-white"
                          : isPicked
                            ? "bg-red-600 text-white"
                            : "bg-muted text-muted-foreground",
                      )}
                    >
                      {LETTERS[i]}
                    </span>
                    <span className="min-w-0">
                      <LatexRenderer content={option} />
                    </span>
                  </button>
                );
              })}
            </div>
            <p role="status" className="mt-4 min-h-5 text-sm leading-6 text-muted-foreground">
              {picked === null
                ? `${current.subject} · ${current.topic} — pick an answer to drain the tile.`
                : correct
                  ? `Mastered — ${remaining - 1} left in the book.`
                  : `Still ${LETTERS[picked]} — the answer is ${LETTERS[current.correctOptionIndex]}. Read the solution, then retry.`}
            </p>
            {picked !== null && !correct && (
              <button
                type="button"
                onClick={() => setPicked(null)}
                className="mt-1 inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-[#1f6b3a] underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:text-[#4ade80]"
              >
                Try this tile again
              </button>
            )}
          </>
        ) : null}
      </div>
    </div>
  );
}
