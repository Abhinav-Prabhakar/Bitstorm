"use client";

import { useRef, useState } from "react";
import { ChevronDown, Download, FileUp, Trash2 } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { parseImportedQuestions } from "@/lib/bank";
import { Button } from "@/components/ui/button";

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function DataTools() {
  const importQuestions = usePracticeStore((s) => s.importQuestions);
  const clearCustom = usePracticeStore((s) => s.clearCustom);
  const customCount = usePracticeStore((s) => s.customQuestions.length);
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    try {
      const text = await file.text();
      const { valid, errors } = parseImportedQuestions(JSON.parse(text));
      const added = valid.length ? importQuestions(valid) : 0;
      setMsg(
        `Imported ${added} new question${added === 1 ? "" : "s"}.` +
          (errors.length ? ` Skipped ${errors.length}: ${errors[0]}` : ""),
      );
    } catch {
      setMsg("That file is not valid JSON. Export a question set and check its shape.");
    }
  }

  function exportProgress() {
    const s = usePracticeStore.getState();
    download(
      "bitstorm-progress.json",
      JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          attempts: s.attempts,
          history: s.history,
          mockResults: s.mockResults,
          customQuestions: s.customQuestions,
          dailyGoal: s.dailyGoal,
          paceSec: s.paceSec,
          targetDate: s.targetDate,
        },
        null,
        2,
      ),
      "application/json",
    );
    setMsg("Progress exported as JSON.");
  }

  function exportCsv() {
    const s = usePracticeStore.getState();
    const rows = [["questionId", "selected", "correct", "timeSec", "tries", "flagged", "bookmarked", "mastered"]];
    for (const [qid, a] of Object.entries(s.attempts))
      rows.push([
        qid,
        String(a.selected ?? ""),
        String(a.correct),
        String(a.timeSec),
        String(a.tries),
        String(a.flagged),
        String(a.bookmarked),
        String(a.mastered),
      ]);
    download(
      "bitstorm-attempts.csv",
      rows.map((r) => r.join(",")).join("\n"),
      "text/csv",
    );
    setMsg("Attempts exported as CSV.");
  }

  return (
    <details className="group rounded-2xl border border-border bg-card p-5">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 rounded-md text-[15px] font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
        <span>Your questions, your data</span>
        <ChevronDown className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        Drop in a JSON question set in the documented format and it joins the
        studio instantly. Everything stays in this browser.
      </p>

      <input
        ref={fileRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        aria-label="Choose a JSON question file to import"
        onChange={(e) => {
          void onFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="min-h-11 bg-[#1f6b3a] text-white hover:bg-[#185631]"
        >
          <FileUp className="size-4" /> Import questions
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={exportProgress}
          className="min-h-11"
        >
          <Download className="size-4" /> Export progress
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={exportCsv}
          className="min-h-11"
        >
          <Download className="size-4" /> Attempts CSV
        </Button>
      </div>

      {customCount > 0 && (
        <div className="mt-3">
          {confirmClear ? (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span>Remove {customCount} imported questions?</span>
              <Button
                type="button"
                size="sm"
                className="min-h-9 bg-red-600 text-white hover:bg-red-700"
                onClick={() => {
                  clearCustom();
                  setConfirmClear(false);
                  setMsg("Imported questions removed.");
                }}
              >
                Remove them
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-9"
                onClick={() => setConfirmClear(false)}
              >
                Keep them
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex min-h-9 items-center gap-1.5 text-sm text-red-700 underline-offset-4 hover:underline dark:text-red-400"
            >
              <Trash2 className="size-3.5" /> Remove {customCount} imported
              questions
            </button>
          )}
        </div>
      )}

      {msg && (
        <p role="status" className="mt-3 text-sm text-[#1f6b3a] dark:text-[#4ade80]">
          {msg}
        </p>
      )}
    </details>
  );
}
