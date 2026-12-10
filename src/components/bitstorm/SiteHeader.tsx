"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CalendarDays,
  Flame,
  Keyboard,
  Menu,
  Monitor,
  Moon,
  Sigma,
  Target,
  Timer,
  XCircle,
  Sun,
  X,
  Zap,
} from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { streakDays } from "@/lib/stats";
import { cn } from "@/lib/utils";
import { ShortcutsDialog } from "./ShortcutsDialog";

const NAV = [
  { href: "/practice", label: "Practice", icon: Target },
  { href: "/exam", label: "Mock exam", icon: Timer },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/mistakes", label: "Mistake book", icon: XCircle },
  { href: "/revision", label: "Revision", icon: Sigma },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const theme = usePracticeStore((s) => s.theme);
  const setTheme = usePracticeStore((s) => s.setTheme);
  const history = usePracticeStore((s) => s.history);
  const targetDate = usePracticeStore((s) => s.targetDate);

  const streak = useMemo(() => streakDays(history), [history]);
  const daysLeft = useMemo(() => {
    if (!targetDate) return null;
    const diff =
      Math.ceil(
        (new Date(`${targetDate}T23:59:59`).getTime() - Date.now()) /
          86_400_000,
      ) || 0;
    return diff;
  }, [targetDate]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "?" || shortcutsOpen || e.ctrlKey || e.metaKey || e.altKey)
        return;
      const target = e.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "SELECT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable ||
        target?.closest("dialog")
      )
        return;
      e.preventDefault();
      setShortcutsOpen(true);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcutsOpen]);

  const nextTheme =
    theme === "system" ? "light" : theme === "light" ? "dark" : "system";
  const themeIcon =
    theme === "dark" ? (
      <Moon className="size-4.5" />
    ) : theme === "light" ? (
      <Sun className="size-4.5" />
    ) : (
      <Monitor className="size-4.5" />
    );

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <header className="nav fixed inset-x-0 top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-full focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-md focus:bg-[#1f6b3a] focus:px-4 focus:text-white"
      >
        Skip to content
      </a>
      <div className="wrap flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="flex min-h-11 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Bitstorm home"
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-[#1f6b3a] text-white">
            <Zap className="size-5" strokeWidth={2.4} />
          </span>
          <span className="text-[17px] font-semibold tracking-tight">
            Bitstorm
          </span>
          <span className="hidden font-mono text-[11px] tracking-widest text-muted-foreground xl:inline">
            BITSAT
          </span>
        </Link>

        <nav aria-label="Study" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={cn(
                "flex min-h-11 shrink-0 items-center rounded-md px-3.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive(item.href)
                  ? "bg-accent text-accent-foreground"
                  : "text-foreground/80",
              )}
            >
              <item.icon className="mr-1.5 size-4 shrink-0" aria-hidden />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/analytics"
            aria-label={`Your study status: ${streak}-day streak${daysLeft !== null ? `, ${daysLeft} days to your exam` : ""}. Open analytics.`}
            title="Streak and days to go — open analytics"
            className="hidden min-h-11 items-center gap-3 rounded-lg border border-border px-3.5 font-mono text-xs transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none xl:inline-flex"
          >
            <span className="inline-flex items-center gap-1.5">
              <Flame className="size-3.5 text-[#1f6b3a]" aria-hidden />
              {streak}d
            </span>
            {daysLeft !== null && (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden />
                {daysLeft}d
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setShortcutsOpen(true)}
            aria-label="Keyboard shortcuts"
            title="Keyboard shortcuts (?)"
            aria-keyshortcuts="?"
            className="hidden size-11 items-center justify-center rounded-md border border-border transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex"
          >
            <Keyboard className="size-4.5" />
          </button>
          <button
            type="button"
            onClick={() => setTheme(nextTheme)}
            aria-label={`Theme: ${theme}. Switch to ${nextTheme} theme`}
            title={`Theme: ${theme} — click for ${nextTheme}`}
            className="flex size-11 items-center justify-center rounded-md border border-border transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {themeIcon}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className="flex size-11 items-center justify-center rounded-md border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          aria-label="Study mobile"
          className="border-t border-border bg-background lg:hidden"
        >
          <div className="wrap flex flex-col py-2">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-md px-3 text-[15px] font-medium focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  isActive(item.href) && "bg-accent text-accent-foreground",
                )}
              >
                <item.icon className="mr-2.5 size-4 shrink-0" aria-hidden />
                {item.label}
              </Link>
            ))}
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 px-3 pt-2 pb-1 font-mono text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Flame className="size-3.5 text-[#1f6b3a]" aria-hidden /> {streak}-day streak
              </span>
              {daysLeft !== null && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="size-3.5" aria-hidden /> {daysLeft} days to go
                </span>
              )}
            </p>
          </div>
        </nav>
      )}
      <ShortcutsDialog
        open={shortcutsOpen}
        onClose={() => setShortcutsOpen(false)}
      />
    </header>
  );
}
