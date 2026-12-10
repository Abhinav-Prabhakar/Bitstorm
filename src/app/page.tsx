import Link from "next/link";
import {
  ArrowRight,
  Atom,
  BarChart3,
  Brain,
  Dna,
  Flag,
  FlaskConical,
  Sigma,
  SpellCheck2,
  Timer,
  Trophy,
  XCircle,
} from "lucide-react";
import { BANK_QUESTIONS } from "@/lib/bank";
import { HeroQuestion } from "@/components/bitstorm/HeroQuestion";

const SUBJECT_META = [
  { name: "Physics", icon: Atom, blurb: "Kinematics to semiconductors, with the calculus done properly." },
  { name: "Chemistry", icon: FlaskConical, blurb: "Mole concept, bonding, GOC and the p-block facts that actually get asked." },
  { name: "Mathematics", icon: Sigma, blurb: "Algebra, calculus, vectors and probability — 40 questions of Part IV." },
  { name: "Biology", icon: Dna, blurb: "The PCB stream's Part IV: cell biology, genetics and ecology." },
  { name: "English Proficiency", icon: SpellCheck2, blurb: "Grammar, vocabulary and comprehension. Only 10 questions, easy to bank." },
  { name: "Logical Reasoning", icon: Brain, blurb: "Series, coding, syllogisms and puzzles. 20 questions of free marks." },
] as const;

const PATTERN = [
  ["Part I", "Physics", "30"],
  ["Part II", "Chemistry", "30"],
  ["Part III (a)", "English Proficiency", "10"],
  ["Part III (b)", "Logical Reasoning", "20"],
  ["Part IV", "Mathematics (PCM) or Biology (PCB)", "40"],
] as const;

export default function Home() {
  const heroQuestion =
    BANK_QUESTIONS.find((q) => q.id === "phy_kin_pp21_q1") ??
    BANK_QUESTIONS[0];

  const counts = new Map<string, number>();
  for (const q of BANK_QUESTIONS)
    counts.set(q.subject, (counts.get(q.subject) ?? 0) + 1);

  return (
    <>
      {/* Screen 1 — hero, alone on its screen (Taste deal: collage) */}
      <section
        data-enter
        className="-mt-16 flex h-[100svh] items-center overflow-hidden bg-[#f8f8f8] pt-16 text-[#0a0a0a] dark:bg-[#f8f8f8]"
      >
        <div className="wrap grid items-center gap-10 py-14 lg:grid-cols-12 lg:gap-6 lg:py-10">
          <div className="lg:col-span-5">
            <p data-enter="2" className="font-mono text-[11px] tracking-widest text-[#1f6b3a]">
              BITSAT PRACTICE · NO ACCOUNT
            </p>
            <h1
              data-enter="2"
              className="mt-4 text-[42px] leading-[1.04] font-medium tracking-[-0.035em] text-balance sm:text-6xl"
            >
              Practise BITSAT at real exam pace.
            </h1>
            <p data-enter="3" className="mt-5 max-w-md text-[17px] leading-8 text-[#3f3f3f]">
              130 questions in 180 minutes, +3 and −1 per answer. Train with
              a pace timer, a question palette and a mistake book that
              remembers every miss.
            </p>
            <div data-enter="3" className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/practice"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-all hover:-translate-y-px hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0"
              >
                Start practising <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/exam"
                className="inline-flex min-h-12 items-center rounded-lg border border-[#0a0a0a]/25 px-6 text-[15px] font-medium transition-all hover:-translate-y-px hover:border-[#0a0a0a] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none active:translate-y-0"
              >
                Take a full mock
              </Link>
            </div>
            <p data-enter="4" className="mt-6 font-mono text-xs text-[#6a6a6a]">
              {BANK_QUESTIONS.length} QUESTIONS · 6 SUBJECTS · PROGRESS STAYS
              IN YOUR BROWSER
            </p>
          </div>

          <div className="relative lg:col-span-6 lg:col-start-7" data-enter="3">
            <HeroQuestion question={heroQuestion} />
            <div
              aria-hidden
              className="absolute -bottom-5 left-5 hidden items-center gap-3 rounded-xl bg-white px-4 py-3 text-[#0a0a0a] shadow-xl ring-1 ring-black/10 sm:flex lg:-left-10"
            >
              <span className="flex size-9 items-center justify-center rounded-full bg-[#1f6b3a] text-white">
                <Trophy className="size-4.5" />
              </span>
              <span>
                <span className="block text-sm font-semibold">+3 · Kinematics</span>
                <span className="block font-mono text-[11px] text-[#6a6a6a]">
                  SOLVED IN 0:42 OF 1:30 PACE
                </span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Subjects */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-white text-[#0a0a0a] dark:bg-[#111111] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
            SIX SUBJECTS
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            The whole paper, in one bank.
          </h2>
          <p className="mt-4 max-w-xl leading-7 text-[#3f3f3f] dark:text-[#a3a3a3]">
            Physics, Chemistry and Part IV carry 100 of the 130 questions.
            English and Logical Reasoning carry the marks most people leave
            behind.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SUBJECT_META.map((s) => {
              const Icon = s.icon;
              const count = counts.get(s.name) ?? 0;
              return (
                <Link
                  key={s.name}
                  href={`/practice?subject=${encodeURIComponent(s.name)}`}
                  className="lift group rounded-2xl border border-[#e0e0e0] bg-[#f8f8f8] p-6 focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none dark:border-white/10 dark:bg-[#171717]"
                >
                  <span className="flex size-11 items-center justify-center rounded-xl bg-[#1f6b3a] text-white">
                    <Icon className="size-5.5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">{s.name}</h3>
                  <p className="mt-1.5 text-sm leading-6 text-[#5f5f5f] dark:text-[#a3a3a3]">
                    {s.blurb}
                  </p>
                  <p className="mt-4 flex items-center justify-between font-mono text-xs text-[#6a6a6a] dark:text-[#939393]">
                    <span>{count} QUESTIONS</span>
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* The paper */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-[#f8f8f8] text-[#0a0a0a]">
        <div className="wrap w-full">
          <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a]">
            THE PATTERN
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            130 questions. 180 minutes. 390 marks.
          </h2>

          <div className="mt-10 overflow-x-auto rounded-2xl border border-[#e0e0e0] bg-white">
            <table className="w-full text-left text-[13px] sm:text-[15px]">
              <thead>
                <tr className="border-b border-[#e0e0e0] font-mono text-xs tracking-wider text-[#6a6a6a]">
                  <th className="px-4 py-4 font-medium sm:px-6">PART</th>
                  <th className="px-4 py-4 font-medium sm:px-6">SECTION</th>
                  <th className="px-4 py-4 text-right font-medium sm:px-6">QUESTIONS</th>
                </tr>
              </thead>
              <tbody>
                {PATTERN.map(([part, section, n]) => (
                  <tr key={part} className="border-b border-[#eeeeee] last:border-0">
                    <td className="px-4 py-4 font-mono text-sm text-[#6a6a6a] sm:px-6">{part}</td>
                    <td className="px-4 py-4 font-medium sm:px-6">{section}</td>
                    <td className="px-4 py-4 text-right font-mono tabular-nums sm:px-6">{n}</td>
                  </tr>
                ))}
                <tr className="bg-[#1f6b3a]/5 font-semibold">
                  <td className="px-4 py-4 font-mono text-sm sm:px-6">TOTAL</td>
                  <td className="px-4 py-4 sm:px-6">+3 correct · −1 wrong · 0 skipped</td>
                  <td className="px-4 py-4 text-right font-mono tabular-nums sm:px-6">130</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {[
              ["No sectional locks", "The brochure guarantees you can go back and change any answer among the 130. The mock palette works the same way."],
              ["About 83 seconds each", "180 minutes over 130 questions is 83 seconds a question. The pace pill trains exactly that."],
              ["12 extra questions", "Answer all 130 and time remains, and 12 bonus questions open up — 3 each from Physics, Chemistry, Part IV and Reasoning."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-2xl border border-[#e0e0e0] bg-white p-6 lg:min-h-[190px]">
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-[#5f5f5f]">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 font-mono text-xs text-[#6a6a6a]">
            PATTERN PER THE OFFICIAL BITSAT-2026 BROCHURE, BITS PILANI.
          </p>
        </div>
      </section>

      {/* How practice works */}
      <section className="screen-sec sec-stack sec-tall flex items-center bg-white text-[#0a0a0a] dark:bg-[#111111] dark:text-[#f8f8f8]">
        <div className="wrap w-full">
          <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
            THE PRACTICE LOOP
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            Answer, time it, fix it, move on.
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            <div className="lift flex min-h-[300px] flex-col rounded-2xl bg-[#0a0a0a] p-6 text-[#f8f8f8] lg:min-h-[440px]">
              <span className="flex size-10 items-center justify-center rounded-lg bg-white/10">
                <Timer className="size-5 text-[#4ade80]" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">1 · Beat the pace pill</h3>
              <p className="mt-2 text-sm leading-6 text-[#a3a3a3]">
                Every question runs its own clock. Green under your target,
                amber past it, red when the question is eating the paper.
              </p>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1.5 font-mono text-sm tabular-nums">
                <span className="size-2 rounded-full bg-[#4ade80]" /> 01:12{" "}
                <span className="text-[#939393]">/ 01:30</span>
              </p>
            </div>

            <div className="lift flex min-h-[300px] flex-col rounded-2xl border border-[#e0e0e0] bg-[#f8f8f8] p-6 dark:border-white/10 dark:bg-[#171717] lg:min-h-[440px]">
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#1f6b3a] text-white">
                <Flag className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">2 · Flag the shaky ones</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f5f5f] dark:text-[#a3a3a3]">
                Flag anything you guessed and bookmark anything worth a
                second look. Both filters survive a refresh.
              </p>
              <p className="mt-5 flex flex-wrap gap-1.5" aria-hidden>
                {[3, 7, 11].map((n) => (
                  <span
                    key={n}
                    className="flex size-8 items-center justify-center rounded-md bg-amber-500 font-mono text-xs font-semibold text-white ring-2 ring-amber-500 ring-offset-2 ring-offset-[#f8f8f8] dark:ring-offset-[#171717]"
                  >
                    {n}
                  </span>
                ))}
                {[4, 5, 6, 8].map((n) => (
                  <span
                    key={n}
                    className="flex size-8 items-center justify-center rounded-md border border-[#d4d4d4] font-mono text-xs dark:border-white/15"
                  >
                    {n}
                  </span>
                ))}
              </p>
            </div>

            <div className="lift flex min-h-[300px] flex-col rounded-2xl border border-[#e0e0e0] bg-[#f8f8f8] p-6 dark:border-white/10 dark:bg-[#171717] lg:min-h-[440px]">
              <span className="flex size-10 items-center justify-center rounded-lg bg-red-600 text-white">
                <XCircle className="size-5" />
              </span>
              <h3 className="mt-4 text-lg font-semibold">3 · Clear the mistake book</h3>
              <p className="mt-2 text-sm leading-6 text-[#5f5f5f] dark:text-[#a3a3a3]">
                Wrong answers collect themselves. Retry them until you can
                mark a topic mastered — then it leaves the book.
              </p>
              <Link
                href="/mistakes"
                className="mt-5 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-[#1f6b3a] underline-offset-4 hover:underline dark:text-[#4ade80]"
              >
                Open the mistake book <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mock exam band */}
      <section className="screen-sec sec-stack flex items-center bg-[#0a0a0a] text-[#f8f8f8]">
        <div className="wrap grid w-full items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="font-mono text-[11px] tracking-widest text-[#4ade80]">
              FULL MOCK EXAM
            </p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight text-balance sm:text-5xl">
              Sit the whole paper before the day.
            </h2>
            <p className="mt-4 max-w-md leading-7 text-[#a3a3a3]">
              130 questions, one global clock, +3 and −1, free navigation
              across every section. Finish with a section-by-section
              scorecard. Short on time? A 30-question sprint or a single
              section drill takes ten minutes.
            </p>
            <Link
              href="/exam"
              className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-all hover:-translate-y-px hover:bg-[#27ae60] focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:outline-none"
            >
              Set up a mock <ArrowRight className="size-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#171717] p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-mono text-xs tracking-widest text-[#939393]">
                EXAMPLE SCORECARD
              </h3>
              <span className="font-mono text-sm text-[#4ade80]">312 / 390</span>
            </div>
            <dl className="mt-5 space-y-4">
              {[
                ["Physics", 27, 30],
                ["Chemistry", 25, 30],
                ["English Proficiency", 9, 10],
                ["Logical Reasoning", 18, 20],
                ["Mathematics", 33, 40],
              ].map(([name, got, total]) => (
                <div key={name as string}>
                  <dt className="flex justify-between text-sm">
                    <span>{name}</span>
                    <span className="font-mono tabular-nums text-[#a3a3a3]">
                      {got}/{total}
                    </span>
                  </dt>
                  <dd className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                    <span
                      className="block h-full rounded-full bg-[#2e9e57]"
                      style={{ width: `${((got as number) / (total as number)) * 100}%` }}
                    />
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-xs leading-5 text-[#939393]">
              Example figures in a sample scorecard. Yours come from your own
              attempts.
            </p>
          </div>
        </div>
      </section>

      {/* Analytics + revision */}
      <section className="screen-sec sec-stack flex items-center bg-[#f8f8f8] text-[#0a0a0a]">
        <div className="wrap w-full">
          <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a]">
            AFTER THE SET
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-medium tracking-tight text-balance sm:text-5xl">
            See where the marks are leaking.
          </h2>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Link
              href="/analytics"
              className="lift group min-h-[300px] rounded-2xl border border-[#e0e0e0] bg-white p-7 focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none lg:min-h-[380px]"
            >
              <BarChart3 className="size-6 text-[#1f6b3a]" />
              <h3 className="mt-3 text-xl font-semibold">Analytics</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#5f5f5f]">
                Accuracy by topic, a study-day heatmap, your streak and a
                pace graph that shows which questions eat your clock.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#1f6b3a]">
                View your dashboard
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
            <Link
              href="/revision"
              className="lift group min-h-[300px] rounded-2xl border border-[#e0e0e0] bg-white p-7 focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none lg:min-h-[380px]"
            >
              <Sigma className="size-6 text-[#1f6b3a]" />
              <h3 className="mt-3 text-xl font-semibold">Formula sheet</h3>
              <p className="mt-2 max-w-md text-sm leading-6 text-[#5f5f5f]">
                The formulas behind the bank, one card each — search,
                filter by subject, revise the night before.
              </p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#1f6b3a]">
                Revise now
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Close */}
      <section className="screen-sec flex items-center bg-[#f8f8f8] text-[#0a0a0a]">
        <div className="wrap w-full text-center">
          <h2 className="mx-auto max-w-3xl text-4xl font-medium tracking-tight text-balance sm:text-6xl">
            Your next mock starts now.
          </h2>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-[#3f3f3f]">
            Set a daily goal, set your exam date, and let the streak do the
            nagging.
          </p>
          <p className="mt-10 font-mono text-xs tracking-widest text-[#6a6a6a]">
            130 QUESTIONS · 180 MINUTES · 390 MARKS · +3 / −1
          </p>
          <p className="mt-3 font-mono text-xs tracking-widest text-[#6a6a6a]">
            151 QUESTIONS IN THE BANK · 6 SUBJECTS · NO ACCOUNT
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/practice"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-all hover:-translate-y-px hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:ring-offset-2 focus-visible:outline-none"
            >
              Start practising <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/exam"
              className="inline-flex min-h-12 items-center rounded-lg border border-[#0a0a0a]/25 px-6 text-[15px] font-medium focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:outline-none"
            >
              Take a full mock
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
