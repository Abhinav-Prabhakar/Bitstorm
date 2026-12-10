import type { Metadata, Viewport } from "next";
import { Host_Grotesk, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { SiteHeader } from "@/components/bitstorm/SiteHeader";
import { SiteFooter } from "@/components/bitstorm/SiteFooter";
import { ThemeApplier } from "@/components/bitstorm/ThemeApplier";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";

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

const MOMENTS_BASE = process.env.BITSTORM_PAGES === "1" ? "/Bitstorm" : "";

const OG_IMAGE = {
  url: "og.png",
  width: 1200,
  height: 630,
  alt: "Bitstorm — BITSAT practice at real exam pace",
} as const;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: "%s · Bitstorm",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  generator: "Next.js",
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "education",
  keywords: [
    "BITSAT",
    "bitsat mock test",
    "BITS Pilani",
    "BITSAT practice questions",
    "physics chemistry maths practice",
    "BITSAT formula sheet",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  alternates: {
    canonical: SITE_URL,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: SITE_TITLE,
    description:
      "130 questions · 180 minutes · +3/−1. Timed practice, full mocks and a mistake book for BITSAT aspirants.",
    url: SITE_URL,
    siteName: SITE_NAME,
    type: "website",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description:
      "130 questions in 180 minutes. Practice, mocks, analytics and a mistake book.",
    images: [OG_IMAGE.url],
  },
  other: {
    "page-type": "software",
    "site-kind": "software",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f8f8f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const THEME_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("bitsat-practice-storage");var preference=raw?JSON.parse(raw)?.state?.theme:null;var dark=preference==="dark"||((preference==="system"||!preference)&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",dark);document.documentElement.style.colorScheme=dark?"dark":"light";document.documentElement.dataset.theme=dark?"dark":"light";}catch(e){}})();`;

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
        <Script id="bitstorm-theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <Script id="bitstorm-moments-early" strategy="beforeInteractive">
          {`document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)`}
        </Script>
        <link rel="modulepreload" href={`${MOMENTS_BASE}/assets/moments/moments.js`} />
        <link rel="modulepreload" href={`${MOMENTS_BASE}/assets/moments/lib.js`} />
        <ThemeApplier />
        <SiteHeader />
        <main id="main-content" className="pt-16">{children}</main>
        <SiteFooter />
        <Script src={`${MOMENTS_BASE}/assets/moments/moments.js`} type="module" strategy="afterInteractive" />
      </body>
    </html>
  );
}
