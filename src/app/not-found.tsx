import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Page not found",
  description: "That page is not in the question bank. Head back to practice.",
  path: "",
});

export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70svh] flex-col items-start justify-center py-16">
      <p className="font-mono text-[11px] tracking-widest text-[#1f6b3a] dark:text-[#4ade80]">
        404 · OFF SYLLABUS
      </p>
      <h1 className="mt-3 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        That page slipped past the palette.
      </h1>
      <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
        The link may be old, or the address mistyped. The practice studio is
        still running.
      </p>
      <Link
        href="/practice"
        className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#1f6b3a] px-6 text-[15px] font-medium text-white transition-all hover:-translate-y-px hover:bg-[#185631] focus-visible:ring-2 focus-visible:ring-[#1f6b3a] focus-visible:ring-offset-2 focus-visible:outline-none active:translate-y-0"
      >
        Start practising <ArrowRight className="size-4" />
      </Link>
    </div>
  );
}
