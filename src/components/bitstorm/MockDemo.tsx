"use client";

import { useMemo, useState } from "react";
import { Clock3 } from "lucide-react";
import { cn } from "@/lib/utils";

type ModeId = "full" | "sprint" | "section";

const MODES: { id: ModeId; label: string; total: number; clock: string; meta: string }[] = [
  { id: "full", label: "Full mock", total: 130, clock: "180:00", meta: "130 Q · 180 MIN" },
  { id: "sprint", label: "Sprint", total: 30, clock: "30:00", meta: "30 Q · 30 MIN" },
  { id: "section", label: "Section drill", total: 30, clock: "36:00", meta: "30 Q · 36 MIN" },
];

function statusFor(index: number, total: number) {
  const answered = Math.floor(total * 0.68);
  const marked = new Set([12, 27, 44, 71, 103].filter((n) => n < total));
  if (index === Math.floor(total * 0.68)) return "current" as const;
  if (index < answered) return marked.has(index + 1) ? ("answered-marked" as const) : ("answered" as const);
  if (marked.has(index + 1)) return "marked" as const;
  return "unvisited" as const;
}

export function MockDemo() {
  const [modeId, setModeId] = useState<ModeId>("full");
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];

  const tiles = useMemo(
    () => Array.from({ length: mode.total }, (_, i) => statusFor(i, mode.total)),
    [mode.total],
  );
  const answeredCount = tiles.filter((s) => s === "answered" || s === "answered-marked").length;
  const markedCount = tiles.filter((s) => s === "marked" || s === "answered-marked").length;
  const unvisitedCount = tiles.filter((s) => s === "unvisited" || s === "current").length;

  return (
    <div data-ui data-mo-block className="overflow-hidden rounded-2xl bg-[#0a0a0a] text-[#f8f8f8] shadow-2xl shadow-black/20 ring-1 ring-black/40">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div
          className="inline-flex flex-wrap gap-1 rounded-lg bg-white/10 p-1"
          role="group"
          aria-label="Mock mode preview"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={modeId === m.id}
              onClick={() => setModeId(m.id)}
              className={cn(
                "min-h-11 rounded-md px-3 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none sm:px-4 sm:text-sm",
                modeId === m.id ? "bg-[#1f6b3a] text-white" : "text-[#d4d4d4] hover:text-white",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-xs tabular-nums">
          <Clock3 className="size-3.5 text-[#4ade80]" aria-hidden /> {mode.clock}
        </span>
      </div>

      <div className="px-5 py-4 sm:px-6 sm:py-5">
        <p className="font-mono text-[11px] tracking-widest text-[#939393]">
          {mode.meta} · ONE CLOCK · FREE NAVIGATION
        </p>
        <div
          role="img"
          aria-label={`Question palette preview: ${mode.total} questions, ${answeredCount} answered, ${markedCount} marked for review. The live palette is in the mock exam.`}
          className="mt-4 flex flex-wrap gap-1 sm:gap-1.5"
        >
          {tiles.map((status, i) => (
            <span
              key={i}
              aria-hidden
              className={cn(
                "flex size-5 items-center justify-center rounded-md font-mono text-[10px] tabular-nums sm:size-9 lg:size-10",
                status === "answered" && "bg-[#1f6b3a] text-white",
                status === "answered-marked" && "bg-[#1f6b3a] text-white shadow-[inset_0_0_0_2px_#fbbf24]",
                status === "marked" && "bg-amber-400 text-amber-950",
                status === "unvisited" && "bg-neutral-800 text-neutral-300 ring-1 ring-neutral-700 ring-inset",
                status === "current" && "bg-neutral-800 text-white ring-2 ring-white ring-inset",
              )}
            >
              {i + 1}
            </span>
          ))}
        </div>
        <p className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-[11px] text-[#939393]">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[4px] bg-[#1f6b3a]" /> ANSWERED {answeredCount}
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[4px] bg-amber-400" /> MARKED {markedCount}
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-[4px] bg-neutral-800 ring-1 ring-neutral-600 ring-inset" /> NOT VISITED {unvisitedCount}
          </span>
        </p>
      </div>
    </div>
  );
}
