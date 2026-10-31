import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    // Allow a 5 MB avatar plus multipart form metadata.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
