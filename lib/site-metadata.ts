import type { Metadata, Viewport } from "next";
import { absoluteUrl, getDictionary, LOCALES, path, SITE_URL, type Locale, type PageKey } from "@/lib/i18n";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const OG_IMAGE = { url: "/og.jpg", width: 1200, height: 630 };

// Token de Google Search Console. Si la variable está vacía, Next.js no emite la meta.
function googleSiteVerification(): Metadata["verification"] | undefined {
  const google = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  return google ? { google } : undefined;
}

// Metadatos comunes del sitio en cada idioma (imagen al compartir, etc.).
export function rootMetadata(locale: Locale): Metadata {
  const t = getDictionary(locale).meta;
  const image = { ...OG_IMAGE, alt: t.ogAlt };
  const verification = googleSiteVerification();
  return {
    metadataBase: new URL(SITE_URL),
    title: t.homeTitle,
    description: t.homeDescription,
    applicationName: t.siteName,
    authors: [{ name: "Martín Villegas Aristizábal", url: SITE_URL }],
    creator: "Martín Villegas Aristizábal",
    publisher: t.siteName,
    category: "photography",
    ...(verification ? { verification } : {}),
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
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
  const pageTitle = title ?? t.homeTitle;
  const pageDescription = description ?? t.homeDescription;
  const image = { ...OG_IMAGE, alt: t.ogAlt };
  return {
    title: pageTitle,
    description: pageDescription,
    alternates: {
      canonical: url,
      languages: { es: path("es", page), en: path("en", page), fr: path("fr", page), "x-default": path("es", page) },
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: absoluteUrl(url),
      siteName: t.siteName,
      locale: t.ogLocale,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: pageDescription,
      images: [image.url],
    },
  };
}
