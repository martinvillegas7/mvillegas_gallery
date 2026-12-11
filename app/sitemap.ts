import type { MetadataRoute } from "next";
import { LOCALES, ROUTES, SITE_URL, type PageKey } from "@/lib/i18n";

const PRIORITY: Record<PageKey, number> = {
  home: 1,
  eventos: 0.8,
  retratos: 0.8,
  naturaleza: 0.8,
  viajes: 0.8,
  impresiones: 0.7,
  contacto: 0.6,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(ROUTES) as PageKey[]).flatMap((page) =>
    LOCALES.map((locale) => ({
      url: `${SITE_URL}${ROUTES[page][locale] === "/" ? "" : ROUTES[page][locale]}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: locale === "es" ? PRIORITY[page] : PRIORITY[page] - 0.1,
      alternates: {
        languages: {
          es: `${SITE_URL}${ROUTES[page].es === "/" ? "" : ROUTES[page].es}`,
          en: `${SITE_URL}${ROUTES[page].en}`,
          fr: `${SITE_URL}${ROUTES[page].fr}`,
        },
      },
    })),
  );
}
