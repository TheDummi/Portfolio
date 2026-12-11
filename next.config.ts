import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  devIndicators: {
    position: "top-left",
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  cacheLife: {
    // Hard-cache Game Vault pages & DB reads; instant bust via updateTag() on /admin edits
    vault: {
      stale: 60 * 60 * 24, // 24 hours client router cache
      revalidate: 60 * 60 * 24 * 30, // 30 days server/ISR cache (0 DB reads between edits)
      expire: 60 * 60 * 24 * 365, // 1 year max lifetime
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 365, // Hard-cache optimized covers & banners for 1 year
    remotePatterns: [
      { protocol: "https", hostname: "cdn2.steamgriddb.com" },
      { protocol: "https", hostname: "cdn.steamgriddb.com" },
      { protocol: "https", hostname: "shared.fastly.steamstatic.com" },
      { protocol: "https", hostname: "shared.akamai.steamstatic.com" },
      { protocol: "https", hostname: "cdn.akamai.steamstatic.com" },
      { protocol: "https", hostname: "steamcdn-a.akamaihd.net" },
    ],
  },
  partialPrefetching: true,
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
