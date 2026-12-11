import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
      },
      {
        protocol: "https",
        hostname: "*.blob.vercel-storage.com",
      },
    ],
  },
  // Cabeceras de seguridad: nadie puede meter la web (ni el admin) dentro de
  // otra página para engañar clics.
  async headers() {
    const common = [
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ];
    return [
      { source: "/:path*", headers: common },
      {
        source: "/admin",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/deporte", destination: "/", permanent: false },
      { source: "/prints", destination: "/impresiones", permanent: true },
    ];
  },
  outputFileTracingExcludes: {
    "*": [
      "public/naturaleza/**",
      "public/retratos/**",
      "public/deporte/**",
      "public/paisaje/**",
      "public/selection/**",
      "public/*.jpg",
      "public/*.jpeg",
      "public/*.png",
      "public/*.webp",
    ],
  },
};

export default nextConfig;
