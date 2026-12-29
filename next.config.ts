import type { NextConfig } from "next";

// Kept deliberately plain so it behaves the same under Turbopack and Webpack
// (see the "dev:webpack" script) on Windows, macOS and Linux.
/** Trip photos come from the API. Only its public files, never a private link (those carry a query). */
const api = new URL(
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api/v1",
);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: api.protocol === "https:" ? "https" : "http",
        hostname: api.hostname,
        port: api.port,
        pathname: "/api/files/**",
        search: "",
      },
      {
        protocol: api.protocol === "https:" ? "https" : "http",
        hostname: api.hostname,
        port: api.port,
        pathname: "/images/**",
        search: "",
      },
    ],
  },
  reactStrictMode: true,
  poweredByHeader: false,
  // The Docker image runs the small standalone server.
  output: process.env.BUILD_STANDALONE ? "standalone" : undefined,
};

export default nextConfig;
