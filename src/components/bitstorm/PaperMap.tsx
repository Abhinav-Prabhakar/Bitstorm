"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

type Stream = "PCM" | "PCB";

interface PaperGroup {
  id: string;
  part: string;
  count: number;
  color: string;
  pcmLabel?: string;
  pcbLabel?: string;
  label?: string;
}

const GROUPS: PaperGroup[] = [
  { id: "physics", part: "Part I", label: "Physics", count: 30, color: "#1f6b3a" },
  { id: "chemistry", part: "Part II", label: "Chemistry", count: 30, color: "#0f766e" },
  { id: "english", part: "Part III a", label: "English Proficiency", count: 10, color: "#b45309" },
  { id: "reasoning", part: "Part III b", label: "Logical Reasoning", count: 20, color: "#525252" },
  {
    id: "partiv",
    part: "Part IV",
    count: 40,
    color: "#14532d",
    pcmLabel: "Mathematics",
    pcbLabel: "Biology",
  },
];

const DEFAULT_READOUT = "83 SEC / QUESTION · +3 / −1 / 0 · 180 MIN";

export function PaperMap() {
  const [stream, setStream] = useState<Stream>("PCM");
  const [readout, setReadout] = useState(DEFAULT_READOUT);

  return (
    <div data-ui className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-2.5 sm:px-7 sm:py-2">
        <p className="font-mono text-[11px] tracking-widest text-muted-foreground">
          130 QUESTIONS · 390 MARKS
        </p>
        <div
          className="inline-flex rounded-lg bg-muted p-1"
          role="group"
          aria-label="Part IV stream"
        >
          {(["PCM", "PCB"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={stream === value}
              onClick={() => {
                setStream(value);
                setReadout(DEFAULT_READOUT);
              }}
              className={cn(
                "min-h-11 rounded-md px-5 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                stream === value
                  ? "bg-[#1f6b3a] text-white"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {value}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-2.5 px-5 py-3 sm:px-7 sm:py-4 sm:gap-2">
        {GROUPS.map((group) => {
          const label =
            group.id === "partiv"
              ? stream === "PCM"
                ? group.pcmLabel
                : group.pcbLabel
              : group.label;
          const mins = Math.round((group.count * 83) / 60);
          const summary = `${group.part} · ${label} · ${group.count} questions · about ${mins} minutes at exam pace`;
          return (
            <div key={group.id} className="grid gap-2">
              <button
                type="button"
                onMouseEnter={() => setReadout(summary.toUpperCase())}
                onFocus={() => setReadout(summary.toUpperCase())}
                onBlur={() => setReadout(DEFAULT_READOUT)}
                aria-label={summary}
                className="flex min-h-11 items-center gap-3 rounded-md text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <span
                  aria-hidden
                  className="size-3 shrink-0 rounded-[4px]"
                  style={{ backgroundColor: group.color }}
                />
                <span className="font-mono text-[11px] tracking-widest text-muted-foreground">
                  {group.part.toUpperCase()}
                </span>
                <span className="text-sm font-medium">{label}</span>
                <span className="ml-auto font-mono text-sm tabular-nums text-muted-foreground">
                  {group.count}
                </span>
              </button>
              <div aria-hidden className="flex flex-wrap gap-0.5 sm:gap-1.5">
                {Array.from({ length: group.count }, (_, i) => (
                  <span
                    key={i}
                    className="size-3 rounded-[4px] sm:size-4"
                    style={{ backgroundColor: group.color }}
                  />
                ))}
              </div>
            </div>
          );
        })}

        <div className="grid gap-2 pt-2">
          <div className="flex min-h-11 items-center gap-3">
            <span
              aria-hidden
              className="size-3 shrink-0 rounded-[4px] border border-dashed border-[#1f6b3a]"
            />
            <span className="font-mono text-[11px] tracking-widest text-muted-foreground">
              BONUS
            </span>
            <span className="text-sm font-medium">12 extra questions</span>
            <span className="ml-auto font-mono text-sm tabular-nums text-muted-foreground">
              +12
            </span>
          </div>
          <div aria-hidden className="flex flex-wrap gap-0.5 sm:gap-1.5">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                className="size-3 rounded-[4px] border border-dashed border-[#1f6b3a] sm:size-4"
              />
            ))}
          </div>
        </div>
      </div>

      <p
        role="status"
        className="px-5 py-3.5 text-center font-mono text-xs tracking-widest sm:py-2 text-[#1f6b3a] sm:px-7 dark:text-[#4ade80]"
      >
        {readout}
      </p>
      <p className="sr-only">
        BITSAT pattern: Physics 30, Chemistry 30, English Proficiency 10,
        Logical Reasoning 20, and 40 from {stream === "PCM" ? "Mathematics" : "Biology"}.
        130 questions in 180 minutes, +3 for a correct answer, −1 for a wrong
        answer, 0 for skipped. Twelve bonus questions open if all 130 are
        answered with time remaining.
      </p>
    </div>
  );
}
