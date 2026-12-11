import type { Metadata, Viewport } from "next";
import { getDictionary, LOCALES, path, SITE_URL, type Locale, type PageKey } from "@/lib/i18n";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Metadatos comunes del sitio en cada idioma (imagen al compartir, etc.).
export function rootMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale).meta;
  const image = { url: "/og.jpg", width: 1200, height: 630, alt: t.ogAlt };
  return {
    metadataBase: new URL(SITE_URL),
    title: t.homeTitle,
    description: t.homeDescription,
    openGraph: {
      title: t.shareTitle,
      description: t.shareDescription,
      siteName: t.siteName,
      locale: t.ogLocale,
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => getDictionary(other).meta.ogLocale),
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: t.shareTitle,
      description: t.shareDescription,
      images: [image.url],
    },
  };
}

// Título, descripción y enlaces a los otros idiomas de una página.
export function pageMetadata(
  locale: Locale,
  page: PageKey,
  title?: string,
  description?: string,
): Metadata {
  const t = getDictionary(locale).meta;
  const url = path(locale, page);
  return {
    ...(title ? { title } : {}),
    ...(description ? { description } : {}),
    alternates: {
      canonical: url,
      languages: { es: path("es", page), en: path("en", page), fr: path("fr", page), "x-default": path("es", page) },
    },
    openGraph: {
      title: title ?? t.shareTitle,
      description: description ?? t.shareDescription,
      url,
      siteName: t.siteName,
      locale: t.ogLocale,
      type: "website",
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: t.ogAlt }],
    },
  };
}
