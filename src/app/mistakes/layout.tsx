import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Mistake book",
  description:
    "Retry wrong answers, revisit flagged questions and mark topics mastered.",
  path: "mistakes/",
});

export default function MistakesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
