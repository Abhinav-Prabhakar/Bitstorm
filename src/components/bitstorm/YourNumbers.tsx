"use client";

import { useEffect, useState } from "react";
import { usePracticeStore } from "@/store/practiceStore";
import { dayKey, streakDays } from "@/lib/stats";

function daysUntil(iso: string): number | null {
  if (!iso) return null;
  const target = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

export function YourNumbers({ bankCount }: { bankCount: number }) {
  const dailyGoal = usePracticeStore((s) => s.dailyGoal);
  const paceSec = usePracticeStore((s) => s.paceSec);
  const targetDate = usePracticeStore((s) => s.targetDate);
  const history = usePracticeStore((s) => s.history);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const fallback = `${bankCount} QUESTIONS IN THE BANK · 6 SUBJECTS · NO ACCOUNT`;
  if (!mounted) {
    return <p className="mt-3 font-mono text-xs tracking-widest text-[#6a6a6a]">{fallback}</p>;
  }

  const today = history[dayKey()];
  const todayCount = today?.answered ?? 0;
  const streak = streakDays(history);
  const daysLeft = daysUntil(targetDate);

  const parts: string[] = [];
  if (dailyGoal > 0) parts.push(`GOAL ${todayCount}/${dailyGoal} TODAY`);
  parts.push(`PACE ${paceSec} SEC`);
  if (streak > 0) parts.push(`${streak}-DAY STREAK`);
  if (daysLeft !== null && daysLeft >= 0) parts.push(`${daysLeft} DAYS TO YOUR SLOT`);
  if (parts.length <= 1) {
    return <p className="mt-3 font-mono text-xs tracking-widest text-[#6a6a6a]">{fallback}</p>;
  }

  return (
    <p className="mt-3 font-mono text-xs tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
      {parts.join(" · ")}
    </p>
  );
}
