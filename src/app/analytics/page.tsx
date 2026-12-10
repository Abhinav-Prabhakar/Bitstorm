"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Flame, Gauge, Target, Trophy } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { getAllQuestions } from "@/lib/bank";
import {
  computeStats,
  dayKey,
  formatDuration,
  lastNDays,
  projectedScore,
  streakDays,
} from "@/lib/stats";
import {
  AccuracyDonut,
  ActivityHeatmap,
  PaceSparkline,
  TopicBars,
} from "@/features/analytics/charts";

export default function AnalyticsPage() {
  const custom = usePracticeStore((s) => s.customQuestions);
  const attempts = usePracticeStore((s) => s.attempts);
  const history = usePracticeStore((s) => s.history);
  const mockResults = usePracticeStore((s) => s.mockResults);
  const dailyGoal = usePracticeStore((s) => s.dailyGoal);

  const questions = useMemo(() => getAllQuestions(custom), [custom]);
  const stats = useMemo(
    () => computeStats(questions, attempts),
    [questions, attempts],
  );
  const streak = streakDays(history);
  const today = history[dayKey()];
  const projected = projectedScore(stats);

  const heatDays = useMemo(
    () =>
      lastNDays(history, 84).map((d) => ({ date: d.date, count: d.answered })),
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

  const bestMock = mockResults.reduce<null | (typeof mockResults)[number]>(
    (best, r) => (!best || r.score > best.score ? r : best),
    null,
  );

  const topicsBySubject = useMemo(() => {
    const map = new Map<string, typeof stats.byTopic>();
    for (const t of stats.byTopic) {
      const list = map.get(t.subject) ?? [];
      list.push(t);
      map.set(t.subject, list);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [stats]);

  const empty = stats.attempted === 0;

  return (
    <div className="wrap pt-8 pb-16 sm:pt-10">
      <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
        ANALYTICS
      </p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Where the marks are leaking.
      </h1>
      <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
        Accuracy by topic, pace by question, and the days you actually
        showed up — all from your own attempts on this device.
      </p>

      {empty ? (
        <section className="mt-10 rounded-2xl border border-border bg-card px-6 py-14 text-center">
          <h2 className="text-xl font-semibold">Nothing to chart yet</h2>
          <p className="mx-auto mt-2 max-w-md text-muted-foreground">
            Answer a set in the practice studio and this page fills in:
            accuracy, pace, streaks and weak topics.
          </p>
          <Link
            href="/practice"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 font-medium text-white hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Answer your first set <ArrowRight className="size-4" />
          </Link>
        </section>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Flame,
                label: "Streak",
                value: `${streak} day${streak === 1 ? "" : "s"}`,
                sub: `${today?.answered ?? 0} answered today of a ${dailyGoal} goal`,
              },
              {
                icon: Target,
                label: "Accuracy",
                value:
                  stats.accuracy !== null
                    ? `${Math.round(stats.accuracy * 100)}%`
                    : "—",
                sub: `${stats.correct} correct · ${stats.wrong} wrong · ${stats.attempted} attempted`,
              },
              {
                icon: Gauge,
                label: "Average pace",
                value: stats.avgSecs !== null ? formatDuration(stats.avgSecs) : "—",
                sub: "per answered question, all subjects",
              },
              {
                icon: Trophy,
                label: "Projected score",
                value: projected !== null ? `${projected} / 390` : "—",
                sub:
                  projected !== null
                    ? "if today's accuracy held over 130 questions"
                    : "attempt 20+ questions to unlock",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <section
                  key={card.label}
                  aria-label={card.label}
                  className="lift rounded-2xl border border-border bg-card p-5"
                >
                  <p className="flex items-center gap-2 font-mono text-[11px] tracking-widest text-muted-foreground">
                    <Icon className="size-4 text-[#1f6b3a] dark:text-[#4ade80]" />
                    {card.label.toUpperCase()}
                  </p>
                  <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                    {card.sub}
                  </p>
                </section>
              );
            })}
          </div>

          <div className="mt-6 grid items-start gap-4 lg:grid-cols-[340px_minmax(0,1fr)]">
            <section
              aria-label="Overall accuracy"
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Overall</h2>
              <div className="mt-4 flex justify-center">
                <AccuracyDonut
                  correct={stats.correct}
                  wrong={stats.wrong}
                  skipped={Math.max(
                    0,
                    questions.length - stats.attempted,
                  )}
                />
              </div>
              <dl className="mt-5 space-y-3">
                {stats.bySubject.map((s) => (
                  <div key={s.subject}>
                    <dt className="flex justify-between text-sm">
                      <span className="font-medium">{s.subject}</span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums">
                        {s.accuracy !== null
                          ? `${Math.round(s.accuracy * 100)}% · ${s.correct}/${s.attempts}`
                          : `${s.attempts} att.`}
                      </span>
                    </dt>
                    <dd className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-[#1f6b3a]"
                        style={{
                          width: `${s.accuracy !== null ? s.accuracy * 100 : 0}%`,
                        }}
                      />
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section
              aria-label="Topic accuracy"
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Accuracy by topic</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Weak topics sit at the top of each subject. Anything under
                40% goes to the front of your next set.
              </p>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {topicsBySubject.map(([subject, rows]) => (
                  <div key={subject}>
                    <h3 className="font-mono text-xs tracking-widest text-muted-foreground">
                      {subject.toUpperCase()}
                    </h3>
                    <div className="mt-3">
                      <TopicBars
                        rows={rows.map((r) => ({
                          label: r.topic,
                          accuracy: r.accuracy,
                          attempts: r.attempts,
                        }))}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="mt-6 grid items-start gap-4 lg:grid-cols-2">
            <section
              aria-label="Study activity"
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Study days</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Questions answered per day, last 12 weeks.
              </p>
              <div className="mt-5 overflow-x-auto">
                <ActivityHeatmap days={heatDays} weeks={12} />
              </div>
            </section>

            <section
              aria-label="Answer pace"
              className="rounded-2xl border border-border bg-card p-6"
            >
              <h2 className="text-lg font-semibold">Pace, question by question</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Seconds per answer for your last {pacePoints.length}{" "}
                questions. The dashed line is 1.25× your median pace (
                {paceThreshold}s).
              </p>
              <div className="mt-5">
                <PaceSparkline
                  points={pacePoints}
                  thresholdSec={paceThreshold}
                  width={520}
                  height={140}
                />
              </div>
            </section>
          </div>

          {mockResults.length > 0 && (
            <section
              aria-label="Mock exam history"
              className="mt-6 rounded-2xl border border-border bg-card p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold">Mock exams</h2>
                {bestMock && (
                  <p className="font-mono text-xs text-muted-foreground">
                    BEST {bestMock.score}/{bestMock.maxScore}
                  </p>
                )}
              </div>
              <ul className="mt-4 divide-y divide-border">
                {mockResults.slice(0, 8).map((r) => (
                  <li
                    key={r.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 text-sm"
                  >
                    <span className="font-medium">{r.title}</span>
                    <span className="font-mono text-xs text-muted-foreground tabular-nums">
                      {new Date(r.date).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                      })}{" "}
                      · {r.correct} correct · {r.wrong} wrong · {r.skipped}{" "}
                      skipped ·{" "}
                      <span className="font-semibold text-foreground">
                        {r.score}/{r.maxScore}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
