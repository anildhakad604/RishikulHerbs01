import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    // Agency / campaign URLs render the landing page; the slug stays in the
    // browser URL and is read client-side for order source attribution.
    return [
      { source: "/s/:slug", destination: "/" },
      { source: "/source-:slug", destination: "/" },
    ];
  },
};

export default nextConfig;
