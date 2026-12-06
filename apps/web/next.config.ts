import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev badge sits over bottom-left buttons on phone layouts.
  devIndicators: false,
  // Let phones on the local network load dev scripts (Next blocks non-localhost
  // origins by default). Dev only; has no effect on production builds.
  allowedDevOrigins: ["192.168.1.17"],
};

export default nextConfig;
