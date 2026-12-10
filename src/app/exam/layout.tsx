import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Mock exam",
  description:
    "Full 130-question BITSAT mocks with one global clock, free navigation and +3/−1 scoring.",
  path: "exam/",
});

export default function ExamLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
