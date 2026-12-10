"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDays, Flame, Menu, Moon, Sun, X, Zap } from "lucide-react";
import { usePracticeStore } from "@/store/practiceStore";
import { streakDays } from "@/lib/stats";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/practice", label: "Practice" },
  { href: "/exam", label: "Mock exam" },
  { href: "/analytics", label: "Analytics" },
  { href: "/mistakes", label: "Mistake book" },
  { href: "/revision", label: "Revision" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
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

  const isActive = (href: string) =>
    pathname === href || pathname?.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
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
          <span className="hidden font-mono text-[11px] tracking-widest text-muted-foreground sm:inline">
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
                "flex min-h-11 items-center rounded-md px-3.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isActive(item.href)
                  ? "bg-accent text-accent-foreground"
                  : "text-foreground/80",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {daysLeft !== null && (
            <span
              className="hidden min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-mono text-xs md:inline-flex"
              title="Days until your target exam date"
            >
              <CalendarDays className="size-3.5" />
              {daysLeft} days to go
            </span>
          )}
          <span
            className="hidden min-h-9 items-center gap-1.5 rounded-full border border-border px-3 font-mono text-xs sm:inline-flex"
            title="Study streak"
          >
            <Flame className="size-3.5 text-[#1f6b3a]" />
            {streak} day{streak === 1 ? "" : "s"}
          </span>
          <button
            type="button"
            onClick={() => {
              const next = theme === "dark" ? "light" : "dark";
              setTheme(next);
              document.documentElement.classList.toggle(
                "dark",
                next === "dark",
              );
            }}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className="flex size-11 items-center justify-center rounded-md border border-border transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {theme === "dark" ? (
              <Sun className="size-4.5" />
            ) : (
              <Moon className="size-4.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label="Toggle menu"
            className="flex size-11 items-center justify-center rounded-md border border-border lg:hidden"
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
                  "flex min-h-11 items-center rounded-md px-3 text-[15px] font-medium",
                  isActive(item.href) && "bg-accent text-accent-foreground",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
