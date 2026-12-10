"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

const ROWS: { keys: string; action: string }[] = [
  { keys: "?", action: "Open or close this shortcut list" },
  { keys: "1–4", action: "Answer a practice or mock question" },
  { keys: "← →", action: "Move to the previous or next question" },
  { keys: "Space", action: "Show or hide the practice solution" },
  { keys: "F", action: "Flag a practice question" },
  { keys: "B", action: "Bookmark a practice question" },
  { keys: "M", action: "Mark a mock question for review" },
  { keys: "⌫", action: "Clear a mock answer" },
  { keys: "Esc", action: "Close this dialog" },
];

export function ShortcutsDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="shortcuts-title"
      className="w-[min(92vw,34rem)] rounded-2xl border border-border bg-popover p-0 text-popover-foreground shadow-2xl backdrop:bg-[#0a0a0a]/55"
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
              KEYBOARD
            </p>
            <h2 id="shortcuts-title" className="mt-1.5 text-xl font-semibold tracking-tight">
              Shortcuts
            </h2>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close shortcuts"
            className="flex size-11 shrink-0 items-center justify-center rounded-md border border-border transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <X className="size-5" />
          </button>
        </div>

        <dl className="mt-5 divide-y divide-border">
          {ROWS.map((row) => (
            <div
              key={row.keys}
              className="flex items-center justify-between gap-4 py-2.5"
            >
              <dt className="order-2 text-right text-sm leading-6 text-muted-foreground">
                {row.action}
              </dt>
              <dd className="order-1 shrink-0">
                <kbd className="inline-flex min-h-8 items-center rounded-md border border-border bg-muted px-2.5 font-mono text-xs font-medium shadow-[0_1px_0_var(--border)]">
                  {row.keys}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </dialog>
  );
}
