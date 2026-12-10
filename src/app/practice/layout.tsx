import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Practice studio",
  description:
    "Timed BITSAT questions with filters, a pace target, flags, bookmarks and instant solutions.",
  path: "practice/",
});

export default function PracticeLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
