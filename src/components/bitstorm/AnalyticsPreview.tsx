"use client";

import { useEffect, useMemo, useState } from "react";
import { usePracticeStore } from "@/store/practiceStore";
import { getAllQuestions } from "@/lib/bank";
import { computeStats, lastNDays } from "@/lib/stats";
import {
  AccuracyDonut,
  ActivityHeatmap,
  PaceSparkline,
  TopicBars,
} from "@/features/analytics/charts";

export function AnalyticsPreview() {
  const custom = usePracticeStore((s) => s.customQuestions);
  const attempts = usePracticeStore((s) => s.attempts);
  const history = usePracticeStore((s) => s.history);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const questions = useMemo(() => getAllQuestions(custom), [custom]);
  const stats = useMemo(
    () => (mounted ? computeStats(questions, attempts) : null),
    [mounted, questions, attempts],
  );
  const heatDays = useMemo(
    () => lastNDays(history, 84).map((d) => ({ date: d.date, count: d.answered })),
    [history],
  );
  const pacePoints = useMemo(
    () =>
      Object.values(attempts)
        .filter((a) => a.selected !== null)
        .sort((a, b) => a.at - b.at)
        .slice(-40)
        .map((a) => a.timeSec),
    [attempts],
  );
  const paceThreshold = useMemo(() => {
    const sorted = [...pacePoints].sort((a, b) => a - b);
    if (!sorted.length) return 90;
    const mid = sorted[Math.floor(sorted.length / 2)] ?? 90;
    return Math.max(15, Math.round(mid * 1.25));
  }, [pacePoints]);

  const topicRows = useMemo(() => {
    if (!stats) return [];
    return [...stats.byTopic]
      .filter((t) => t.attempts > 0)
      .sort((a, b) => (a.accuracy ?? 1) - (b.accuracy ?? 1))
      .slice(0, 5)
      .map((t) => ({ label: `${t.subject} · ${t.topic}`, accuracy: t.accuracy, attempts: t.attempts }));
  }, [stats]);

  if (!mounted || !stats) {
    return <div aria-hidden className="min-h-60 sm:min-h-80 rounded-2xl border border-border bg-card" />;
  }

  const empty = stats.attempted === 0;

  return (
    <div data-ui className="grid gap-4 lg:grid-cols-2">
      <section aria-label="Your accuracy and weakest topics" className="flex min-h-60 sm:min-h-80 flex-col justify-center rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h3 className="text-base font-semibold">Accuracy by topic</h3>
        {empty ? (
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Nothing charted yet — your donut, weakest topics and pace line
            appear here the moment you answer in the studio.
          </p>
        ) : (
          <>
            <AccuracyDonut correct={stats.correct} wrong={stats.wrong} skipped={0} className="mt-4" />
            {topicRows.length > 0 && (
              <div className="mt-6 border-t border-border pt-5">
                <TopicBars rows={topicRows} />
              </div>
            )}
          </>
        )}
      </section>

      <section aria-label="Your pace and activity" className="flex min-h-60 sm:min-h-80 flex-col justify-center rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h3 className="text-base font-semibold">Pace and study days</h3>
        {empty ? (
          <div aria-hidden className="mt-5 space-y-3">
            <div className="h-24 rounded-xl bg-muted/60" />
            <div className="flex gap-1.5">
              {Array.from({ length: 12 }, (_, i) => (
                <span key={i} className="h-8 flex-1 rounded-md bg-muted/60" />
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Grey until your first attempt — then these are your real numbers.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-4 overflow-x-auto">
              <PaceSparkline points={pacePoints} thresholdSec={paceThreshold} width={380} height={110} className="max-w-full" />
            </div>
            <div className="mt-5 overflow-x-auto border-t border-border pt-5">
              <ActivityHeatmap days={heatDays} weeks={12} />
            </div>
          </>
        )}
      </section>
    </div>
  );
}
