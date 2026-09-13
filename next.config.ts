import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl =
  createNextIntlPlugin("./i18n.ts");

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

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],

    formats: ["image/avif", "image/webp"],

    deviceSizes: [
      320,
      480,
      640,
      750,
      828,
      1080,
      1200,
      1440,
      1920,
    ],

    imageSizes: [
      32,
      48,
      64,
      96,
      128,
      160,
      200,
      256,
      384,
    ],
  },
};

console.log("NEXT CONFIG LOADED");

export default withNextIntl(nextConfig);