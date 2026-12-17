import type { NextConfig } from "next";

// Deployed as static files to GitHub Pages (anuj.tech), so the build is a
// static export. Cache Components and Partial Prefetching don't support that.
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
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
