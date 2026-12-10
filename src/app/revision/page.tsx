"use client";

import { useMemo, useState } from "react";
import { Atom, Dna, FlaskConical, LayoutGrid, Search, Sigma, SpellCheck2 } from "lucide-react";
import { formulas, type FormulaSubject } from "@/features/revision/formulas";
import { LatexRenderer } from "@/components/LatexRenderer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const SUBJECT_ICONS: Record<string, typeof Atom> = {
  All: LayoutGrid,
  Physics: Atom,
  Chemistry: FlaskConical,
  Mathematics: Sigma,
  Biology: Dna,
  English: SpellCheck2,
};

const SUBJECTS: ("All" | FormulaSubject)[] = [
  "All",
  "Physics",
  "Chemistry",
  "Mathematics",
  "Biology",
  "English",
];

export default function RevisionPage() {
  const [query, setQuery] = useState("");
  const [subject, setSubject] = useState<(typeof SUBJECTS)[number]>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return formulas.filter((f) => {
      if (subject !== "All" && f.subject !== subject) return false;
      if (!q) return true;
      return `${f.title} ${f.formula} ${f.note} ${f.subject}`
        .toLowerCase()
        .includes(q);
    });
  }, [query, subject]);

  return (
    <div className="wrap pt-8 pb-16 sm:pt-10">
      <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
        FORMULA SHEET
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        The night-before pile, sorted.
      </h1>
      <p className="sr-only">
        One card per formula behind the bank — search it, filter it, read
        the one-line note and move on.
      </p>

      <div className="mt-8 flex flex-col gap-4">
        <div className="grid max-w-md gap-1.5">
          <Label htmlFor="formula-search" className="sr-only">
            Search formulas
          </Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="formula-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try “lens”, “Bayes”, “pH”…"
              className="min-h-11 pl-9"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Subject">
          {SUBJECTS.map((s) => {
            const Icon = SUBJECT_ICONS[s];
            return (
            <button
              key={s}
              type="button"
              aria-pressed={subject === s}
              onClick={() => setSubject(s)}
              className={cn(
                "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                subject === s
                  ? "border-[#1f6b3a] bg-[#1f6b3a] text-white"
                  : "border-border bg-card hover:border-[#1f6b3a]",
              )}
            >
              <Icon className="mr-1.5 size-4 shrink-0" aria-hidden />
              {s}
            </button>
            );
          })}
        </div>

        <p className="sr-only" role="status">
          {filtered.length} of {formulas.length} formulas
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">No formula matches that</h2>
          <p className="mx-auto mt-2 max-w-sm text-muted-foreground">
            Try a shorter search, or clear the subject filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setSubject("All");
            }}
            className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-[#1f6b3a] px-5 font-medium text-white hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Show all formulas
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((f) => (
            <article
              key={f.id}
              className="lift flex flex-col rounded-2xl border border-border bg-card p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-[#1f6b3a]/10 px-2.5 py-1 text-xs font-semibold text-[#1f6b3a] dark:text-[#4ade80]">
                  {f.subject}
                </span>
              </div>
              <h2 className="mt-3 text-[16px] font-semibold text-pretty">
                {f.title}
              </h2>
              <div className="mt-3 overflow-x-auto rounded-xl bg-muted/60 px-3 py-3 text-center text-[15px]">
                <LatexRenderer content={`$$${f.formula}$$`} />
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                {f.note}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
