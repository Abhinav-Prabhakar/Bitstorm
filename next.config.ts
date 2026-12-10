import type { NextConfig } from "next";

// Bitstorm ships as a fully static export so it can live on GitHub Pages
// (repo path: /Bitstorm/) from the `main` branch `docs/` folder.
// Local dev/build stays at the root; `npm run build:pages` sets
// BITSTORM_PAGES=1 to prefix every asset/link with /Bitstorm.
const isPages = process.env.BITSTORM_PAGES === "1";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  reactStrictMode: true,
  images: { unoptimized: true },
  basePath: isPages ? "/Bitstorm" : "",
};

export default nextConfig;
