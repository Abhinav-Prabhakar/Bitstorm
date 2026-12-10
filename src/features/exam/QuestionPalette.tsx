export type QuestionPaletteStatus =
  | 'answered'
  | 'marked'
  | 'answered-marked'
  | 'unvisited'
  | 'current';

export interface QuestionPaletteSection {
  name: string;
  /** Inclusive global index of the first question in this section. */
  startIndex: number;
  /** Exclusive global index after the last question in this section. */
  endIndex: number;
  /**
   * Status per question in this section, indexed from 0 at startIndex.
   * 'current' is accepted for callers that fold it into status; the
   * current outline also follows currentIndex regardless of status.
   * Missing entries are treated as 'unvisited'.
   */
  statuses: ReadonlyArray<QuestionPaletteStatus>;
}

export interface QuestionPaletteProps {
  sections: ReadonlyArray<QuestionPaletteSection>;
  /** Global index of the current question. -1 or out of range means none. */
  currentIndex: number;
  onJump: (index: number) => void;
  className?: string;
}

const LEGEND: ReadonlyArray<{ label: string; swatchClassName: string }> = [
  { label: 'Answered', swatchClassName: 'bg-[#1f6b3a]' },
  { label: 'Marked for review', swatchClassName: 'bg-amber-400' },
  {
    label: 'Answered and marked',
    swatchClassName:
      'bg-[#1f6b3a] shadow-[inset_0_0_0_2px_#fbbf24]',
  },
  {
    label: 'Not visited',
    swatchClassName: 'bg-neutral-800 ring-1 ring-inset ring-neutral-700',
  },
  {
    label: 'Current question',
    swatchClassName:
      'bg-neutral-800 outline-2 outline-solid outline-neutral-50 outline-offset-1',
  },
];

function statusLabel(
  status: QuestionPaletteStatus,
  isCurrent: boolean,
): string {
  let base: string;
  switch (status) {
    case 'answered':
      base = 'answered';
      break;
    case 'marked':
      base = 'marked for review';
      break;
    case 'answered-marked':
      base = 'answered and marked for review';
      break;
    case 'current':
      base = 'current';
      break;
    default:
      base = 'not visited';
      break;
  }
  return isCurrent && status !== 'current' ? `${base}, current` : base;
}

function buttonClassName(
  status: QuestionPaletteStatus,
  isCurrent: boolean,
): string {
  const base =
    'flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-50 focus-visible:ring-offset-2 focus-visible:ring-offset-neutral-900';

  let state: string;
  if (status === 'answered-marked') {
    state =
      'bg-[#1f6b3a] text-white shadow-[inset_0_0_0_2px_#fbbf24] hover:bg-[#185631]';
  } else if (status === 'answered') {
    state = 'bg-[#1f6b3a] text-white hover:bg-[#185631]';
  } else if (status === 'marked') {
    state = 'bg-amber-400 text-neutral-950 hover:bg-amber-300';
  } else {
    state =
      'bg-neutral-800 text-neutral-200 ring-1 ring-inset ring-neutral-700 hover:bg-neutral-700';
  }

  const current = isCurrent
    ? ' outline-2 outline-solid outline-neutral-50 outline-offset-2'
    : '';

  return `${base} ${state}${current}`;
}

/**
 * Presentational question palette for the mock exam runner.
 * Pure component: pass section ranges with per-question statuses.
 * Typically built from a MockPaper as:
 * sections={paper.sections.map(s => ({ ...s, statuses: slice }))}.
 */
export function QuestionPalette({
  sections,
  currentIndex,
  onJump,
  className,
}: QuestionPaletteProps) {
  return (
    <section
      aria-label="Question palette"
      className={`space-y-5 rounded-xl border border-neutral-800 bg-neutral-900 p-4 text-neutral-100${
        className ? ` ${className}` : ''
      }`}
    >
      <p className="text-sm font-medium text-neutral-300">Question palette</p>

      {sections.map((section) => {
        const count = Math.max(0, section.endIndex - section.startIndex);
        if (count === 0) return null;

        return (
          <div
            key={`${section.name}-${section.startIndex}-${section.endIndex}`}
            className="space-y-2"
          >
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-sm font-medium text-neutral-100">
                {section.name}
              </p>
              <p className="text-xs text-neutral-400">
                {`Questions ${section.startIndex + 1}–${section.endIndex}`}
              </p>
            </div>
            <div
              role="group"
              aria-label={section.name}
              className="flex flex-wrap gap-1.5"
            >
              {Array.from({ length: count }, (_, offset) => {
                const index = section.startIndex + offset;
                const status =
                  section.statuses[offset] ?? 'unvisited';
                const isCurrent = index === currentIndex;
                const label = `Question ${index + 1}, ${statusLabel(status, isCurrent)}`;
                return (
                  <button
                    key={index}
                    type="button"
                    aria-label={label}
                    aria-current={isCurrent ? 'true' : undefined}
                    title={label}
                    onClick={() => onJump(index)}
                    className={buttonClassName(status, isCurrent)}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div className="flex flex-wrap gap-x-4 gap-y-2 border-t border-neutral-800 pt-3">
        {LEGEND.map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-1.5 text-xs text-neutral-300"
          >
            <span
              aria-hidden="true"
              className={`h-4 w-4 shrink-0 rounded-sm ${item.swatchClassName}`}
            />
            {item.label}
          </span>
        ))}
      </div>
    </section>
  );
}
