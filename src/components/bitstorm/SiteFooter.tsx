import Link from "next/link";
import { ShieldCheck, Zap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="closing bg-[#0a0a0a] text-[#f8f8f8]">
      <div className="wrap pt-12 pb-20">
        <div className="grid gap-10 md:grid-cols-12 md:gap-6">
        <div className="md:col-span-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#1f6b3a] text-white">
              <Zap className="size-5" strokeWidth={2.4} />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Bitstorm
            </span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-[#a3a3a3]">
            BITSAT practice at real exam pace — 130 questions, 180 minutes,
            +3 and −1. Your progress never leaves this browser.
          </p>
        </div>

        <nav aria-label="Study" className="md:col-span-3">
          <h3 className="font-mono text-xs tracking-widest text-[#939393]">
            STUDY
          </h3>
          <ul className="mt-2 space-y-0.5 text-sm">
            {[
              ["/practice", "Practice studio"],
              ["/exam", "Mock exam"],
              ["/analytics", "Analytics"],
              ["/mistakes", "Mistake book"],
              ["/revision", "Formula sheet"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link
                  href={href}
                  className="inline-flex min-h-11 items-center text-[#d4d4d4] underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-3">
          <h3 className="font-mono text-xs tracking-widest text-[#939393]">
            THE PAPER
          </h3>
          <div aria-hidden className="mt-4 flex h-3 overflow-hidden rounded-full">
            {[
              { label: "Physics 30", value: 30, color: "#1f6b3a" },
              { label: "Chemistry 30", value: 30, color: "#0f766e" },
              { label: "English + Reasoning 30", value: 30, color: "#b45309" },
              { label: "Maths or Biology 40", value: 40, color: "#14532d" },
            ].map((seg) => (
              <span
                key={seg.label}
                title={seg.label}
                className="h-full"
                style={{ flexGrow: seg.value, backgroundColor: seg.color }}
              />
            ))}
          </div>
          <p className="mt-2.5 font-mono text-[11px] tracking-widest text-[#939393]">
            130 QUESTIONS · 180 MIN · 390 MARKS
          </p>
          <ul className="sr-only">
            <li>Physics · 30 questions</li>
            <li>Chemistry · 30 questions</li>
            <li>English + Reasoning · 30</li>
            <li>Maths or Biology · 40</li>
            <li>180 minutes · 390 marks</li>
          </ul>
        </div>

        <div className="md:col-span-3">
          <h3 className="font-mono text-xs tracking-widest text-[#939393]">
            ON THIS DEVICE
          </h3>
          <p className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm text-[#d4d4d4]">
            <ShieldCheck className="size-4 shrink-0 text-[#4ade80]" aria-hidden />
            Local-only storage
          </p>
          <p className="sr-only">
            Attempts, streaks and imported questions are stored only in your
            browser. Export them any time from the practice studio.
          </p>
        </div>
        </div>
        <div className="flex flex-col gap-1 pt-6 text-xs text-[#939393] sm:flex-row sm:items-center sm:justify-between">
          <span>Bitstorm — original practice material, not BITS Pilani papers.</span>
          <span>Pattern per the official BITSAT-2026 brochure.</span>
        </div>
      </div>
    </footer>
  );
}
