import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  experimental: {
    // route.go handlers: the Stackbase API is written in Go.
    goRoutes: true,
    // React Compiler running as native code inside Turbopack.
    turbopackRustReactCompiler: true,
    // Retries navigations after a dropped connection and powers the offline banner.
    useOffline: true,
    // Server request timeline in Next.js DevTools (development only).
    requestInsights: true,
  },
  headers: async () => [{ source: "/(.*)", headers: securityHeaders }],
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
