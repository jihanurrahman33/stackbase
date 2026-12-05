import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // route.go handlers: the Stackbase API is written in Go.
    goRoutes: true,
  },
  cacheComponents: true,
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
