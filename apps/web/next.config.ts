import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits over bottom-left buttons on phone layouts.
  devIndicators: false,
  // Let phones on the local network load dev scripts (Next blocks non-localhost
  // origins by default). Dev only; has no effect on production builds.
  allowedDevOrigins: ["192.168.1.17"],
  experimental: {
    // Question pictures are uploaded through a Server Function (up to 4 MB
    // each, checked in teacher/actions.ts). Vercel caps requests at 4.5 MB.
    serverActions: { bodySizeLimit: "4.5mb" },
  },
};

export default nextConfig;
