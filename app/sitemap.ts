import type { MetadataRoute } from "next";

const SITE_URL = "https://mvillegas-gallery.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "", priority: 1 },
    { path: "/eventos", priority: 0.8 },
    { path: "/retratos", priority: 0.8 },
    { path: "/naturaleza", priority: 0.8 },
    { path: "/viajes", priority: 0.8 },
    { path: "/prints", priority: 0.6 },
    { path: "/contacto", priority: 0.6 },
  ];
  return pages.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority,
  }));
}
