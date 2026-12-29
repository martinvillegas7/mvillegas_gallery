import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    minimumCacheTTL: 2678400,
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
      { key: "Link", value: "</llms.txt>; rel=\"describedby\"" },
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
      {
        source: "/admin/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
      {
        source: "/llms.txt",
        headers: [
          { key: "Cache-Control", value: "public, max-age=300, stale-while-revalidate=86400" },
          { key: "X-Robots-Tag", value: "index, follow" },
        ],
      },
      {
        source: "/:file(og.jpg|logo-martin-villegas.png|logo-martin-villegas-blanco.png|autoretrato.jpg)",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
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
