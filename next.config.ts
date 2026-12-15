import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The home page reads main.md from the repo at request time.
  outputFileTracingIncludes: { "/": ["./main.md"] },
};

export default nextConfig;
