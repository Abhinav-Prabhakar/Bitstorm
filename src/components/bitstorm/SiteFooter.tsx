import Link from "next/link";
import { Zap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="bg-[#0a0a0a] text-[#f8f8f8]">
      <div className="wrap grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#1f6b3a] text-white">
              <Zap className="size-5" strokeWidth={2.4} />
            </span>
            <span className="text-lg font-semibold tracking-tight">
              Bitstorm
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#a3a3a3]">
            BITSAT practice at real exam pace — 130 questions, 180 minutes,
            +3 and −1. Your progress never leaves this browser.
          </p>
        </div>

        <nav aria-label="Study">
          <h2 className="font-mono text-xs tracking-widest text-[#939393]">
            STUDY
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm">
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
                  className="inline-flex min-h-8 items-center text-[#d4d4d4] underline-offset-4 hover:text-white hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-mono text-xs tracking-widest text-[#939393]">
            THE PAPER
          </h2>
          <ul className="mt-4 space-y-2.5 text-sm text-[#d4d4d4]">
            <li>Physics · 30 questions</li>
            <li>Chemistry · 30 questions</li>
            <li>English + Reasoning · 30</li>
            <li>Maths or Biology · 40</li>
            <li>180 minutes · 390 marks</li>
          </ul>
        </div>

        <div>
          <h2 className="font-mono text-xs tracking-widest text-[#939393]">
            ON THIS DEVICE
          </h2>
          <p className="mt-4 text-sm leading-6 text-[#d4d4d4]">
            Attempts, streaks and imported questions are stored only in your
            browser. Export them any time from the practice studio.
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-1 py-5 text-xs text-[#939393] sm:flex-row sm:items-center sm:justify-between">
          <span>Bitstorm — original practice material, not BITS Pilani papers.</span>
          <span>Pattern per the official BITSAT-2026 brochure.</span>
        </div>
      </div>
    </footer>
  );
}
