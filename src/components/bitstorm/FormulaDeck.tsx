"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formulas, type FormulaSubject } from "@/features/revision/formulas";
import { LatexRenderer } from "@/components/LatexRenderer";
import { cn } from "@/lib/utils";

const SUBJECTS: FormulaSubject[] = ["Physics", "Chemistry", "Mathematics", "Biology", "English"];

export function FormulaDeck() {
  const [subject, setSubject] = useState<FormulaSubject>("Physics");
  const [index, setIndex] = useState(0);

  const entries = useMemo(() => formulas.filter((f) => f.subject === subject), [subject]);
  const safeIndex = entries.length ? ((index % entries.length) + entries.length) % entries.length : 0;
  const entry = entries[safeIndex];

  function select(nextSubject: FormulaSubject) {
    setSubject(nextSubject);
    setIndex(0);
  }

  function step(delta: number) {
    setIndex((i) => i + delta);
  }

  return (
    <div data-ui className="overflow-hidden rounded-2xl bg-[#0a0a0a] text-[#f8f8f8] shadow-2xl shadow-black/20 ring-1 ring-black/40">
      <div className="flex flex-wrap gap-2 px-5 py-5 sm:px-6" role="group" aria-label="Formula subject">
        {SUBJECTS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={subject === s}
            onClick={() => select(s)}
            className={cn(
              "min-h-11 rounded-full px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none",
              subject === s ? "bg-[#f8f8f8] text-[#0a0a0a]" : "text-[#d4d4d4] ring-1 ring-white/20 ring-inset hover:text-white",
            )}
          >
            {s}
          </button>
        ))}
      </div>

      {entry ? (
        <div className="px-5 py-12 sm:px-8 sm:py-10">
          <p className="font-mono text-[11px] tracking-widest text-[#939393]">
            {entry.subject.toUpperCase()} · {entry.title.toUpperCase()}
          </p>
          <div
            key={entry.id}
            className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-left text-[clamp(1.25rem,2.6vw,2rem)] leading-snug"
          >
            {entry.formula.split(/\\qquad?\s*/).filter(Boolean).map((seg, i) => (
              <span key={i}>
                <LatexRenderer content={`$${seg}$`} />
              </span>
            ))}
          </div>
          <p className="mt-5 max-w-xl text-sm leading-6 text-[#a3a3a3]">{entry.note}</p>
          <div className="mt-8 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label={`Previous ${subject} formula`}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none"
            >
              <ChevronLeft className="size-5" />
            </button>
            <p aria-live="polite" className="font-mono text-xs tabular-nums text-[#939393]">
              {safeIndex + 1} / {entries.length}
            </p>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label={`Next ${subject} formula`}
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-white/20 transition-colors hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      ) : (
        <p className="px-6 py-14 text-center text-[#939393]">No formulas in this subject yet.</p>
      )}
    </div>
  );
}
