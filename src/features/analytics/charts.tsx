// Pure presentational charts for analytics. Props only; no store or hooks.

const GREEN = "#1f6b3a";
const RED = "#dc2626";
const AMBER = "#d97706";
const GREY = "#9ca3af";
const SKIPPED = "#a3a3a3";

function sanitizeCount(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function formatSeconds(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return Number.isInteger(value) ? String(value) : String(parseFloat(value.toFixed(1)));
}

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
}

/* ------------------------------------------------------------------ */
/* Accuracy donut                                                      */
/* ------------------------------------------------------------------ */

export interface AccuracyDonutProps {
  correct: number;
  wrong: number;
  skipped: number;
  size?: number;
  className?: string;
}

export function AccuracyDonut({
  correct = 0,
  wrong = 0,
  skipped = 0,
  size = 168,
  className = "",
}: AccuracyDonutProps) {
  const safeCorrect = sanitizeCount(correct);
  const safeWrong = sanitizeCount(wrong);
  const safeSkipped = sanitizeCount(skipped);
  const total = safeCorrect + safeWrong + safeSkipped;
  const attempted = safeCorrect + safeWrong;
  const accuracy = attempted > 0 ? safeCorrect / attempted : 0;
  const accuracyPercent = Math.round(accuracy * 100);
  const summary = attempted > 0
    ? `Accuracy ${accuracyPercent}%: ${safeCorrect} correct, ${safeWrong} wrong, ${safeSkipped} skipped.`
    : `Accuracy 0%: no attempts yet. ${safeCorrect} correct, ${safeWrong} wrong, ${safeSkipped} skipped.`;
  const chartSize = Number.isFinite(size) && size > 0 ? size : 168;

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const rawSegments = [
    { label: "Correct", value: safeCorrect, color: GREEN },
    { label: "Wrong", value: safeWrong, color: RED },
    { label: "Skipped", value: safeSkipped, color: SKIPPED },
  ];
  const activeSegmentCount = rawSegments.filter((segment) => segment.value > 0).length;
  const gap = activeSegmentCount > 1 ? 2 : 0;
  let cumulative = 0;
  const segments = rawSegments.map((segment) => {
    const length = total > 0 ? (segment.value / total) * circumference : 0;
    const rendered = {
      ...segment,
      dashLength: Math.max(length - gap, 0),
      dashOffset: -cumulative,
    };
    cumulative += length;
    return rendered;
  });

  return (
    <div className={`flex flex-wrap items-center gap-5 ${className}`}>
      <svg
        width={chartSize}
        height={chartSize}
        viewBox="0 0 120 120"
        role="img"
        aria-label={summary}
        className="shrink-0"
      >
        <title>{summary}</title>
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke={GREY}
          strokeOpacity={0.18}
          strokeWidth="15"
        />
        <g transform="rotate(-90 60 60)">
          {segments
            .filter((segment) => segment.value > 0)
            .map((segment) => (
              <circle
                key={segment.label}
                cx="60"
                cy="60"
                r={radius}
                fill="none"
                stroke={segment.color}
                strokeWidth="15"
                strokeDasharray={`${segment.dashLength} ${circumference - segment.dashLength}`}
                strokeDashoffset={segment.dashOffset}
              >
                <title>{`${segment.label}: ${segment.value}`}</title>
              </circle>
            ))}
        </g>
        <text
          x="60"
          y="59"
          textAnchor="middle"
          fontSize="20"
          fontWeight="700"
          fill="currentColor"
        >
          {`${accuracyPercent}%`}
        </text>
        <text
          x="60"
          y="75"
          textAnchor="middle"
          fontSize="9"
          fill="currentColor"
          opacity={0.65}
        >
          Accuracy
        </text>
      </svg>

      <ul className="min-w-36 space-y-1.5 text-sm text-neutral-600 dark:text-neutral-300">
        {rawSegments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 shrink-0 rounded-full"
              style={{ backgroundColor: segment.color }}
            />
            <span>{segment.label}</span>
            <span className="ml-auto pl-4 tabular-nums text-neutral-900 dark:text-neutral-100">
              {segment.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Topic bars                                                          */
/* ------------------------------------------------------------------ */

export interface TopicBarRow {
  label: string;
  /** Accuracy as a fraction in [0, 1], or null when there are no attempts. */
  accuracy: number | null;
  attempts: number;
}

export interface TopicBarsProps {
  rows: TopicBarRow[];
  className?: string;
}

export function TopicBars({ rows, className = "" }: TopicBarsProps) {
  if (!rows || rows.length === 0) {
    return (
      <p className={`text-sm text-neutral-500 dark:text-neutral-400 ${className}`}>
        No topic data yet.
      </p>
    );
  }

  return (
    <ul className={`space-y-3 ${className}`}>
      {rows.map((row, index) => {
        const attempts = sanitizeCount(row.attempts);
        const hasData = row.accuracy !== null && attempts > 0;
        const clamped = hasData ? clamp01(row.accuracy as number) : 0;
        const percentPoints = Math.round(clamped * 100);
        const color = !hasData
          ? GREY
          : clamped >= 0.7
            ? GREEN
            : clamped >= 0.4
              ? AMBER
              : RED;
        const displayValue = hasData ? `${percentPoints}%` : "Not attempted";

        return (
          <li key={`${row.label}-${index}`}>
            <div className="flex items-baseline justify-between gap-3">
              <span
                title={row.label}
                className="min-w-0 truncate text-sm text-neutral-700 dark:text-neutral-200"
              >
                {row.label}
              </span>
              <span className="flex shrink-0 items-baseline gap-2">
                <span className="text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
                  {`${attempts} ${attempts === 1 ? "attempt" : "attempts"}`}
                </span>
                <span
                  className={`text-sm font-medium tabular-nums ${
                    hasData
                      ? "text-neutral-900 dark:text-neutral-100"
                      : "text-neutral-500 dark:text-neutral-400"
                  }`}
                >
                  {displayValue}
                </span>
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${row.label}: ${displayValue}`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={hasData ? percentPoints : undefined}
              aria-valuetext={hasData ? displayValue : "Not attempted"}
              className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700"
            >
              <div
                className="h-full rounded-full"
                style={{
                  width: `${hasData ? percentPoints : 0}%`,
                  backgroundColor: color,
                }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Activity heatmap                                                    */
/* ------------------------------------------------------------------ */

export interface ActivityDay {
  date: string;
  count: number;
}

export interface ActivityHeatmapProps {
  days: ActivityDay[];
  weeks?: number;
  className?: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
// Rows are Sunday..Saturday (getUTCDay). Label only Mon / Wed / Fri.
const WEEKDAY_LABELS: Record<number, string> = { 1: "Mon", 3: "Wed", 5: "Fri" };

function parseDateUTC(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatISODate(date: Date): string {
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

function addDays(date: Date, amount: number): Date {
  return new Date(date.getTime() + amount * DAY_MS);
}

function todayUTC(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function ActivityHeatmap({
  days,
  weeks = 12,
  className = "",
}: ActivityHeatmapProps) {
  const weekCount = Number.isFinite(weeks)
    ? Math.min(52, Math.max(1, Math.floor(weeks)))
    : 12;

  const counts = new Map<string, number>();
  for (const day of days ?? []) {
    const parsed = parseDateUTC(day.date);
    if (!parsed) continue;
    const iso = formatISODate(parsed);
    const count = Number.isFinite(day.count) ? Math.max(0, Math.round(day.count)) : 0;
    counts.set(iso, (counts.get(iso) ?? 0) + count);
  }

  // Anchor the window to the latest day supplied (or today when empty) so
  // the grid is deterministic for a given data set, then align the first
  // column to the Sunday of the week `weekCount - 1` weeks before the
  // week containing the anchor day.
  let anchorDate = todayUTC();
  if (counts.size > 0) {
    let latest: Date | null = null;
    for (const iso of counts.keys()) {
      const parsed = parseDateUTC(iso);
      if (parsed && (latest === null || parsed.getTime() > latest.getTime())) {
        latest = parsed;
      }
    }
    if (latest) anchorDate = latest;
  }

  const anchorWeekSunday = addDays(anchorDate, -anchorDate.getUTCDay());
  const startDate = addDays(anchorWeekSunday, -(weekCount - 1) * 7);

  let maxCount = 0;
  for (let offset = 0; offset < weekCount * 7; offset += 1) {
    const iso = formatISODate(addDays(startDate, offset));
    const count = counts.get(iso) ?? 0;
    if (count > maxCount) maxCount = count;
  }

  function opacityFor(count: number): number {
    if (count <= 0 || maxCount <= 0) return 0.08;
    const ratio = count / maxCount;
    if (ratio <= 0.25) return 0.35;
    if (ratio <= 0.5) return 0.55;
    if (ratio <= 0.75) return 0.75;
    return 1;
  }

  const cell = 10;
  const gap = 2;
  const step = cell + gap;
  const labelWidth = 26;
  const topHeight = 14;
  const width = labelWidth + weekCount * step - gap + 4;
  const height = topHeight + 7 * step - gap + 4;

  let lastMonth = -1;
  const monthLabels: { col: number; label: string }[] = [];
  for (let col = 0; col < weekCount; col += 1) {
    const month = addDays(startDate, col * 7).getUTCMonth();
    if (col === 0 || month !== lastMonth) {
      monthLabels.push({ col, label: MONTH_SHORT[month] });
    }
    lastMonth = month;
  }

  const legendOpacities = [0.08, 0.35, 0.55, 0.75, 1];

  return (
    <div className={className}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`Activity over the last ${weekCount} weeks`}
        className="h-auto max-w-full"
      >
        <title>{`Activity over the last ${weekCount} weeks`}</title>

        {monthLabels.map((item) => (
          <text
            key={`month-${item.col}`}
            x={labelWidth + item.col * step}
            y={10}
            fontSize="8"
            fill="currentColor"
            opacity={0.65}
          >
            {item.label}
          </text>
        ))}

        {Object.entries(WEEKDAY_LABELS).map(([rowIndex, label]) => (
          <text
            key={label}
            x={0}
            y={topHeight + Number(rowIndex) * step + cell - 2}
            fontSize="8"
            fill="currentColor"
            opacity={0.65}
          >
            {label}
          </text>
        ))}

        {Array.from({ length: weekCount }, (_, col) =>
          Array.from({ length: 7 }, (_, row) => {
            const cellDate = addDays(startDate, col * 7 + row);
            const iso = formatISODate(cellDate);
            const isFuture = cellDate.getTime() > anchorDate.getTime();
            const count = isFuture ? 0 : counts.get(iso) ?? 0;
            const title = isFuture
              ? null
              : count === 0
                ? `No activity on ${iso}`
                : `${count} ${count === 1 ? "question" : "questions"} on ${iso}`;

            return (
              <rect
                key={iso}
                x={labelWidth + col * step}
                y={topHeight + row * step}
                width={cell}
                height={cell}
                rx={2}
                fill={GREEN}
                fillOpacity={isFuture ? 0.03 : opacityFor(count)}
              >
                {title ? <title>{title}</title> : null}
              </rect>
            );
          }),
        )}
      </svg>

      <div
        aria-hidden="true"
        className="mt-1 flex items-center justify-end gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
      >
        <span>Less</span>
        {legendOpacities.map((opacity) => (
          <span
            key={opacity}
            className="h-2.5 w-2.5 rounded-[2px]"
            style={{ backgroundColor: GREEN, opacity }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Pace sparkline                                                      */
/* ------------------------------------------------------------------ */

export interface PaceSparklineProps {
  /** Seconds spent on each question, in order. */
  points: number[];
  /**
   * Seconds above which a question counts as slow. When omitted, the
   * threshold is 1.25 times the median pace (90 seconds when there is
   * no usable data).
   */
  thresholdSec?: number;
  width?: number;
  height?: number;
  className?: string;
}

export function PaceSparkline({
  points,
  thresholdSec,
  width = 320,
  height = 96,
  className = "",
}: PaceSparklineProps) {
  const values = (points ?? [])
    .filter((value) => Number.isFinite(value))
    .map((value) => Math.max(0, value));

  const chartWidth = Number.isFinite(width) && width > 0 ? width : 320;
  const chartHeight = Number.isFinite(height) && height > 0 ? height : 96;

  const dataMedian = median(values);
  let threshold =
    thresholdSec !== undefined && Number.isFinite(thresholdSec) && thresholdSec > 0
      ? thresholdSec
      : values.length > 0
        ? dataMedian * 1.25
        : 90;
  if (!Number.isFinite(threshold) || threshold <= 0) threshold = 90;

  const maxPoint = values.length > 0 ? Math.max(...values) : 0;
  const maxY = Math.max(maxPoint, threshold) * 1.15 || 90;

  const padLeft = 8;
  const padRight = 8;
  const padTop = 12;
  const padBottom = 16;
  const innerWidth = Math.max(chartWidth - padLeft - padRight, 1);
  const innerHeight = Math.max(chartHeight - padTop - padBottom, 1);
  const baselineY = padTop + innerHeight;

  function xFor(index: number): number {
    if (values.length <= 1) return padLeft + innerWidth / 2;
    return padLeft + (index * innerWidth) / (values.length - 1);
  }

  function yFor(value: number): number {
    return baselineY - (clamp01(value / maxY) * innerHeight);
  }

  const thresholdY = yFor(threshold);
  const coords = values.map((value, index) => ({
    x: xFor(index),
    y: yFor(value),
    value,
  }));
  const polylinePoints = coords.map((coord) => `${coord.x},${coord.y}`).join(" ");
  const pointRadius = values.length > 60 ? 1.2 : 2;
  const summary = values.length > 0
    ? `Pace per question in seconds. Median ${formatSeconds(dataMedian)} seconds, slow threshold ${formatSeconds(threshold)} seconds.`
    : "No pace data yet.";

  return (
    <svg
      width={chartWidth}
      height={chartHeight}
      viewBox={`0 0 ${chartWidth} ${chartHeight}`}
      role="img"
      aria-label={summary}
      data-threshold-sec={threshold}
      className={`h-auto max-w-full ${className}`}
    >
      <title>{summary}</title>

      <line
        x1={padLeft}
        x2={chartWidth - padRight}
        y1={thresholdY}
        y2={thresholdY}
        stroke={AMBER}
        strokeWidth={1}
        strokeDasharray="4 3"
        data-threshold-sec={threshold}
      />
      <text
        x={chartWidth - padRight}
        y={Math.max(padTop - 2, thresholdY - 4)}
        textAnchor="end"
        fontSize="9"
        fill={AMBER}
      >
        {`Slow · ${formatSeconds(threshold)} sec`}
      </text>

      {values.length > 0 ? (
        <>
          <polyline
            points={polylinePoints}
            fill="none"
            stroke={GREEN}
            strokeWidth={1.5}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          {coords.map((coord, index) => (
            <circle
              key={index}
              cx={coord.x}
              cy={coord.y}
              r={pointRadius}
              fill={coord.value > threshold ? AMBER : GREEN}
            >
              <title>{`Question ${index + 1}: ${formatSeconds(coord.value)} sec`}</title>
            </circle>
          ))}
          <text
            x={padLeft}
            y={chartHeight - 4}
            fontSize="8"
            fill="currentColor"
            opacity={0.55}
          >
            Question 1
          </text>
          {values.length > 1 ? (
            <text
              x={chartWidth - padRight}
              y={chartHeight - 4}
              textAnchor="end"
              fontSize="8"
              fill="currentColor"
              opacity={0.55}
            >
              {`Question ${values.length}`}
            </text>
          ) : null}
        </>
      ) : (
        <text
          x={chartWidth / 2}
          y={chartHeight / 2 + 4}
          textAnchor="middle"
          fontSize="11"
          fill="currentColor"
          opacity={0.6}
        >
          No pace data yet.
        </text>
      )}
    </svg>
  );
}
