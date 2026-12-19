import type { NextConfig } from "next";

// Kept deliberately plain so it behaves the same under Turbopack and Webpack
// (see the "dev:webpack" script) on Windows, macOS and Linux.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
