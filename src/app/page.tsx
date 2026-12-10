import Link from "next/link";
import {
  ArrowRight,
  Atom,
  Bookmark,
  Brain,
  Dna,
  Flag,
  FlaskConical,
  Hash,
  Target,
  Sigma,
  SpellCheck2,
  Timer,
} from "lucide-react";
import { BANK_QUESTIONS } from "@/lib/bank";
import { HeroQuestion } from "@/components/bitstorm/HeroQuestion";
import { PaperMap } from "@/components/bitstorm/PaperMap";
import { StackDrain } from "@/components/bitstorm/StackDrain";
import { MockDemo } from "@/components/bitstorm/MockDemo";
import { AnalyticsPreview } from "@/components/bitstorm/AnalyticsPreview";
import { FormulaDeck } from "@/components/bitstorm/FormulaDeck";
import { YourNumbers } from "@/components/bitstorm/YourNumbers";

const SUBJECT_META = [
  { name: "Physics", icon: Atom },
  { name: "Chemistry", icon: FlaskConical },
  { name: "Mathematics", icon: Sigma },
  { name: "Biology", icon: Dna },
  { name: "English Proficiency", icon: SpellCheck2 },
  { name: "Logical Reasoning", icon: Brain },
] as const;

function plainStem(text: string): string {
  return text
    .replace(/\$/g, "")
    .replace(/\\[a-zA-Z]+/g, " ")
    .replace(/[{}\\]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PRIMARY_CTA =
  "inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-all hover:-translate-y-px hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0";

const SECONDARY_CTA =
  "inline-flex min-h-12 items-center rounded-lg border border-border px-6 text-[15px] font-medium transition-all hover:-translate-y-px hover:border-foreground/60 focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none active:translate-y-0";

export default function Home() {
  const heroQuestion =
    BANK_QUESTIONS.find((q) => q.id === "phy_kin_pp21_q1") ??
    BANK_QUESTIONS[0];

  const counts = new Map<string, number>();
  for (const q of BANK_QUESTIONS)
    counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);

  const stackQuestions = ["Physics", "Chemistry", "Mathematics", "Biology", "English Proficiency"]
    .map((subject) => BANK_QUESTIONS.find((q) => q.subject === subject))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  return (
    <>
      {/* Screen 1 — hero, alone on its screen (Taste deal: collage) */}
      <section
        data-enter
        className="-mt-16 flex min-h-[100svh] items-center overflow-hidden bg-[#f8f8f8] pt-12 text-[#0a0a0a] sm:pt-16 dark:bg-[#f8f8f8]"
      >
        <div className="wrap w-full pt-8 pb-4 sm:py-14 lg:py-10">
          <div className="hero-text hero-split grid items-start gap-6 lg:grid-cols-12 lg:gap-6">
          <div className="hero-copy lg:col-span-5">
            <h1
              data-enter="2"
              className="text-[32px] leading-[1.08] font-medium tracking-[-0.035em] text-balance sm:text-6xl sm:leading-[1.05]"
            >
              Practise BITSAT at real exam pace.
            </h1>
            <p data-enter="3" className="mt-3 max-w-md text-[15px] leading-6 text-[#3f3f3f] sm:mt-5 sm:text-[17px] sm:leading-8">
              130 questions in 180 minutes, +3 and −1 per answer. Train with
              a pace timer, a question palette and a mistake book that
              remembers every miss.
            </p>
            <div data-enter="3" className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <Link href="/practice" className={`${PRIMARY_CTA} max-sm:px-4 max-sm:text-sm`}>
                Start practising <ArrowRight className="size-4" />
              </Link>
              <Link href="/exam" className={`${SECONDARY_CTA} max-sm:px-4 max-sm:text-sm`}>
                Start a full mock
              </Link>
            </div>
            <p data-enter="4" className="mt-5 font-mono text-xs text-[#4d4d4d] sm:mt-7">
              {BANK_QUESTIONS.length} QUESTIONS · 6 SUBJECTS · PROGRESS STAYS
              IN YOUR BROWSER
            </p>
          </div>

          <div className="hero-visual relative lg:col-span-6 lg:col-start-7" data-enter="3">
            <HeroQuestion question={heroQuestion} />
          </div>
          </div>
        </div>
      </section>

      {/* Question bank by subject */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-white text-[#0a0a0a] dark:bg-[#111111] dark:text-[#f8f8f8]">
        <div className="wrap w-full pt-5">
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            Question bank by subject
          </h2>
          <p className="mt-4 font-mono text-xs text-[#4d4d4d] dark:text-[#a3a3a3]">
            PHYSICS + CHEMISTRY + PART IV = 100 OF 130 IN THE PAPER
          </p>

          <div data-ui className="mt-12">
            {SUBJECT_META.map((s) => {
              const Icon = s.icon;
              const count = counts.get(s.name) ?? 0;
              const sample = BANK_QUESTIONS.find((q) => q.subject === s.name);
              const share = BANK_QUESTIONS.length ? (count / BANK_QUESTIONS.length) * 100 : 0;
              return (
                <Link
                  key={s.name}
                  href={`/practice?subject=${encodeURIComponent(s.name)}`}
                  aria-label={`${s.name}: ${count} questions in the bank. Open in the practice studio.`}
                  className="group grid min-h-11 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-b border-[#e0e0e0] py-9 transition-colors sm:py-6 hover:bg-[#f8f8f8] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none sm:grid-cols-[auto_minmax(0,2fr)_minmax(0,3fr)_auto_auto] sm:gap-x-6 dark:border-white/10 dark:hover:bg-[#171717]"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#1f6b3a] text-white">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-semibold sm:text-base">
                      {s.name}
                    </span>
                    <span className="mt-1.5 block h-1.5 w-full overflow-hidden rounded-full bg-[#e0e0e0] dark:bg-white/10" aria-hidden>
                      <span
                        className="block h-full rounded-full bg-[#1f6b3a] transition-all duration-300 group-hover:bg-[#27ae60]"
                        style={{ width: `${share}%` }}
                      />
                    </span>
                  </span>
                  <span className="hidden min-w-0 truncate text-sm text-[#4d4d4d] sm:block dark:text-[#a3a3a3]" aria-hidden>
                    {sample ? plainStem(sample.questionText) : ""}
                  </span>
                  <span className="text-right">
                    <span className="block font-mono text-2xl leading-none font-semibold tabular-nums sm:text-3xl">
                      {count}
                    </span>
                    <span className="mt-1 block font-mono text-[10px] tracking-widest text-[#6a6a6a] dark:text-[#939393]">
                      IN THE BANK
                    </span>
                  </span>
                  <ArrowRight className="hidden size-5 shrink-0 text-[#1f6b3a] transition-transform group-hover:translate-x-0.5 sm:block dark:text-[#4ade80]" aria-hidden />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* BITSAT paper pattern */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-[#f8f8f8] text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <h2 className="max-w-2xl text-[26px] leading-tight font-medium tracking-tight text-balance sm:text-5xl sm:leading-none">
            BITSAT paper pattern — 130 questions
          </h2>
          <div className="mt-8 sm:mt-6">
            <PaperMap />
          </div>
          <p className="mt-4 font-mono text-xs text-[#4d4d4d] dark:text-[#a3a3a3]">
            PATTERN PER THE OFFICIAL BITSAT-2026 BROCHURE, BITS PILANI.
          </p>
        </div>
      </section>

      {/* Mistake book practice loop */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-white text-[#0a0a0a] dark:bg-[#111111] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            Mistake book practice loop
          </h2>
          <p className="mt-4 max-w-xl leading-6 text-[#3f3f3f] sm:leading-7 dark:text-[#a3a3a3]">
            Wrong answers collect themselves. Drain the stack here — the same
            loop runs in the studio, with a pace pill, flags and bookmarks.
          </p>

          <div className="mt-6">
            <StackDrain questions={stackQuestions} />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/mistakes" className={PRIMARY_CTA}>
              Open the mistake book <ArrowRight className="size-4" />
            </Link>
            <span className="hidden flex-wrap gap-2 sm:inline-flex" aria-label="Also in the practice studio">
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e0e0e0] px-4 font-mono text-xs dark:border-white/15">
                <Timer className="size-4 text-[#1f6b3a] dark:text-[#4ade80]" aria-hidden /> PACE PILL
              </span>
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e0e0e0] px-4 font-mono text-xs dark:border-white/15">
                <Flag className="size-4 text-[#1f6b3a] dark:text-[#4ade80]" aria-hidden /> FLAG
              </span>
              <span className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#e0e0e0] px-4 font-mono text-xs dark:border-white/15">
                <Bookmark className="size-4 text-[#1f6b3a] dark:text-[#4ade80]" aria-hidden /> BOOKMARK
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* Mock exam palette */}
      <section data-moment="line-carries-colour" data-moment-opts='{"from":"base"}' className="screen-sec sec-stack flex items-center bg-[#0a0a0a] text-[#f8f8f8]">
        <div className="wrap grid w-full items-start gap-10 lg:grid-cols-2 lg:gap-6">
          <div className="self-center">
            <h2 className="text-3xl font-medium tracking-tight text-balance sm:text-5xl">
              Mock exam question palette
            </h2>
            <p className="mt-4 max-w-md leading-7 text-[#a3a3a3]">
              One global clock, free navigation, +3/−1. Jump anywhere, mark
              for review, clear an answer — the palette below is the real
              control, shrunk.
            </p>
            <Link href="/exam" className={`${PRIMARY_CTA} mt-7`}>
              Set up your mock exam <ArrowRight className="size-4" />
            </Link>
          </div>
          <MockDemo />
        </div>
      </section>

      {/* Analytics */}
      <section className="screen-sec sec-stack flex items-center bg-[#f8f8f8] text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            Analytics: accuracy, pace and streak
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-[#3f3f3f] dark:text-[#a3a3a3]">
            These panels read your own attempts on this device. Answer a set
            and they stop being empty.
          </p>
          <div className="mt-8">
            <AnalyticsPreview />
          </div>
          <Link
            href="/analytics"
            className={`${PRIMARY_CTA} mt-8`}
          >
            View your dashboard <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Formula sheet */}
      <section className="screen-sec sec-stack flex items-center bg-white text-[#0a0a0a] dark:bg-[#111111] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <h2 className="max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            Formula sheet revision deck
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-[#3f3f3f] dark:text-[#a3a3a3]">
            One formula at poster size. Step through subjects — the full
            searchable sheet lives in revision.
          </p>
          <div className="mt-8">
            <FormulaDeck />
          </div>
          <Link href="/revision" className={`${PRIMARY_CTA} mt-8`}>
            Revise formulas <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Close */}
      <section className="screen-sec flex items-center bg-[#f8f8f8] text-[#0a0a0a] dark:bg-[#0a0a0a] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <h2 data-moment="liquid-type" data-moment-opts='{"strength":1}' className="mo-lt__type font-medium tracking-tight text-balance">
            Your next mock starts now.
          </h2>
          <div className="mt-10 grid w-full grid-cols-3 gap-6">
            {([
              ["130", "QUESTIONS", Hash],
              ["180", "MINUTES", Timer],
              ["390", "MARKS", Target],
            ] as const).map(([n, label, Icon]) => (
              <div key={label} className="rounded-2xl border border-border bg-card p-5 sm:p-10">
                <Icon className="size-5 text-[#1f6b3a] dark:text-[#4ade80]" aria-hidden />
                <p className="mt-3 font-mono text-[28px] leading-none font-semibold tabular-nums sm:text-5xl">{n}</p>
                <p className="mt-2 font-mono text-[11px] tracking-widest text-[#4d4d4d] dark:text-[#a3a3a3]">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex h-16 w-full overflow-hidden rounded-full">
            {[
              { v: 30, c: "#1f6b3a" },
              { v: 30, c: "#0f766e" },
              { v: 10, c: "#b45309" },
              { v: 20, c: "#525252" },
              { v: 40, c: "#14532d" },
            ].map((seg, i) => (
              <span key={i} className="h-full" style={{ flexGrow: seg.v, backgroundColor: seg.c }} />
            ))}
          </div>
          <YourNumbers bankCount={BANK_QUESTIONS.length} />
          <p className="mt-6 max-w-5xl leading-7 text-[#3f3f3f] dark:text-[#a3a3a3]">
            Set a daily goal and your exam date in the studio — the streak
            does the nagging.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 lg:[&>*]:flex-1 lg:[&>*]:justify-center">
            <Link href="/practice" className={PRIMARY_CTA}>
              Start practising <ArrowRight className="size-4" />
            </Link>
            <Link href="/exam" className={SECONDARY_CTA}>
              Start a full mock
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
