import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

const ROUTES = [
  { path: "", priority: 1 },
  { path: "practice/", priority: 0.9 },
  { path: "exam/", priority: 0.9 },
  { path: "analytics/", priority: 0.7 },
  { path: "mistakes/", priority: 0.7 },
  { path: "revision/", priority: 0.7 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return ROUTES.map((route) => ({
    url: new URL(route.path, SITE_URL).toString(),
    lastModified,
    changeFrequency: "weekly",
    priority: route.priority,
  }));
}
