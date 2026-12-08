import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  trailingSlash: true,
  transpilePackages: ["@drkumar/shared"],
  poweredByHeader: false,
  devIndicators: false,
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: "/:slug((?!sitemap\\.)[^/]+).xml",
          destination: "/sitemaps/:slug",
        },
        {
          source: "/:slug((?!sitemap\\.)[^/]+).xml/",
          destination: "/sitemaps/:slug/",
        },
      ],
    };
  },
};

export default nextConfig;
