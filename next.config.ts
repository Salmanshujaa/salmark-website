import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "500mb",
    },
  },

  logging: {
    fetches: {
      fullUrl: true,
    },
  },
};

console.log("NEXT CONFIG LOADED");

export default nextConfig;