import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Analytics",
  description:
    "Accuracy, pace, streaks, topic gaps and mock history from your BITSAT practice.",
  path: "analytics/",
});

export default function AnalyticsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
