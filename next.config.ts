import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
];

const NOINDEX_HEADERS = [
  { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
  { key: "Cache-Control", value: "no-store, max-age=0" },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: SECURITY_HEADERS,
      },
      {
        source: "/dashboard/:path*",
        headers: NOINDEX_HEADERS,
      },
      {
        source: "/admin/:path*",
        headers: NOINDEX_HEADERS,
      },
      {
        source: "/create/:path*",
        headers: NOINDEX_HEADERS,
      },
      {
        source: "/auth/:path*",
        headers: NOINDEX_HEADERS,
      },
      {
        source: "/api/:path*",
        headers: NOINDEX_HEADERS,
      },
    ];
  },
};

export default nextConfig;
