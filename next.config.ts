import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    serverActions: {
      // Default is 1 MB; listings allow up to 6 photos, which can easily
      // exceed that on their own (full-res phone photos). Server Actions
      // read the whole multipart body before any app code sees it, so this
      // has to be configured here, not checked after the fact.
      bodySizeLimit: "10mb",
    },
  },
  images: {
    remotePatterns: [
      // Cloudflare R2's free public-access subdomain. If you switch to a
      // custom domain for the bucket later, update this hostname to match.
      { protocol: "https", hostname: "*.r2.dev" },
    ],
  },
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
