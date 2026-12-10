import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Formula sheet",
  description:
    "A searchable BITSAT formula sheet for physics, chemistry, maths, biology and English.",
  path: "revision/",
});

export default function RevisionLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
