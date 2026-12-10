import type { Metadata } from "next";

export const SITE_URL = "https://abhinav-prabhakar.github.io/Bitstorm/";
export const SITE_NAME = "Bitstorm";
export const SITE_TITLE = "Bitstorm — BITSAT practice at real exam pace";
export const SITE_DESCRIPTION =
  "Practise BITSAT the way it is set: 130 questions in 180 minutes, +3 and −1. Timed practice, full mocks, a mistake book and analytics — free, no account.";

const OG_IMAGE = {
  url: "og.png",
  width: 1200,
  height: 630,
  alt: "Bitstorm — BITSAT practice at real exam pace",
} as const;

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const url = new URL(path.replace(/^\//, ""), SITE_URL).toString();
  const pageTitle = `${title} · Bitstorm`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: pageTitle,
      description,
      url,
      siteName: SITE_NAME,
      type: "website",
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: [OG_IMAGE.url],
    },
  };
}
