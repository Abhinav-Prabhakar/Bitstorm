import type { Metadata, Viewport } from "next";
import { Host_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/bitstorm/SiteHeader";
import { SiteFooter } from "@/components/bitstorm/SiteFooter";
import { ThemeApplier } from "@/components/bitstorm/ThemeApplier";

const host = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jbmono = JetBrains_Mono({
  variable: "--font-jbmono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const SITE_URL = "https://abhinav-prabhakar.github.io/Bitstorm/";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Bitstorm — BITSAT practice at real exam pace",
    template: "%s · Bitstorm",
  },
  description:
    "Practise BITSAT the way it is set: 130 questions in 180 minutes, +3 and −1. Timed practice, full mocks, a mistake book and analytics — free, no account.",
  keywords: [
    "BITSAT",
    "bitsat mock test",
    "BITS Pilani",
    "physics chemistry maths practice",
  ],
  openGraph: {
    title: "Bitstorm — BITSAT practice at real exam pace",
    description:
      "130 questions · 180 minutes · +3/−1. Timed practice, full mocks and a mistake book for BITSAT aspirants.",
    url: SITE_URL,
    siteName: "Bitstorm",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Bitstorm — BITSAT practice at real exam pace",
    description:
      "130 questions in 180 minutes. Practice, mocks, analytics and a mistake book.",
  },
  other: {
    "page-type": "software",
    "site-kind": "software",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="soft"
      data-buttons="solid"
      suppressHydrationWarning
    >
      <body className={`${host.variable} ${jbmono.variable} min-h-screen`}>
        <ThemeApplier />
        <SiteHeader />
        <main className="pt-16">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
