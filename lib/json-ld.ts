import { photoAlt } from "@/lib/optimized-image";
import { INSTAGRAM_HANDLE, WHATSAPP_NUMBER } from "@/lib/contact-links";
import {
  absoluteUrl,
  getDictionary,
  path,
  SITE_URL,
  type Locale,
  type PageKey,
} from "@/lib/i18n";
import { instagramProfileUrl, type SiteContent } from "@/lib/site-content-types";
import type { GalleryCategory } from "@/lib/categories";
import type { GalleryImage } from "@/lib/gallery-types";

const PERSON_ID = `${SITE_URL}/#person`;
const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function serializeJsonLd(data: unknown) {
  return jsonLd(data);
}

function personNode(content: SiteContent) {
  const instagram = instagramProfileUrl(content.contact.instagram || INSTAGRAM_HANDLE);
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Martín Villegas Aristizábal",
    alternateName: ["Martín Villegas", "Martin Villegas Aristizabal"],
    jobTitle: "Fotógrafo",
    description:
      "Fotógrafo colombiano con base en Medellín. Naturaleza y fauna, retratos, eventos, viajes, arquitectura e impresiones fine art.",
    url: SITE_URL,
    image: `${SITE_URL}/autoretrato.jpg`,
    email: content.contact.email,
    telephone: `+${WHATSAPP_NUMBER}`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Medellín",
      addressRegion: "Antioquia",
      addressCountry: "CO",
    },
    sameAs: [instagram],
    knowsLanguage: ["es", "en", "fr"],
  };
}

function businessNode(content: SiteContent, locale: Locale) {
  const t = getDictionary(locale);
  return {
    "@type": ["ProfessionalService", "LocalBusiness"],
    "@id": BUSINESS_ID,
    name: t.meta.siteName,
    description: t.meta.homeDescription,
    url: SITE_URL,
    image: `${SITE_URL}/og.jpg`,
    logo: `${SITE_URL}/logo-martin-villegas.png`,
    email: content.contact.email,
    telephone: `+${WHATSAPP_NUMBER}`,
    founder: { "@id": PERSON_ID },
    address: {
      "@type": "PostalAddress",
      addressLocality: "Medellín",
      addressRegion: "Antioquia",
      addressCountry: "CO",
    },
    areaServed: [
      { "@type": "City", name: "Medellín" },
      { "@type": "Country", name: "Colombia" },
      { "@type": "City", name: "París" },
    ],
    availableLanguage: ["Spanish", "English", "French"],
    sameAs: [instagramProfileUrl(content.contact.instagram || INSTAGRAM_HANDLE)],
    knowsAbout: [
      "Fotografía de naturaleza",
      "Fotografía de fauna",
      "Retratos",
      "Fotografía de eventos",
      "Fotografía de viajes",
      "Impresiones fine art",
    ],
  };
}

function websiteNode(locale: Locale) {
  const t = getDictionary(locale);
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: t.meta.siteName,
    url: SITE_URL,
    inLanguage: ["es-CO", "en", "fr"],
    publisher: { "@id": PERSON_ID },
    copyrightHolder: { "@id": PERSON_ID },
  };
}

function breadcrumb(locale: Locale, page: PageKey, name: string) {
  const home = getDictionary(locale).meta.siteName;
  const items = [
    { "@type": "ListItem", position: 1, name: home, item: absoluteUrl(path(locale, "home")) },
  ];
  if (page !== "home") {
    items.push({
      "@type": "ListItem",
      position: 2,
      name,
      item: absoluteUrl(path(locale, page)),
    });
  }
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path(locale, page))}#breadcrumb`,
    itemListElement: items,
  };
}

export function homeJsonLd(locale: Locale, content: SiteContent) {
  const t = getDictionary(locale);
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, locale),
      websiteNode(locale),
      {
        "@type": "WebPage",
        "@id": `${absoluteUrl(path(locale, "home"))}#webpage`,
        url: absoluteUrl(path(locale, "home")),
        name: t.meta.homeTitle,
        description: t.meta.homeDescription,
        inLanguage: locale === "es" ? "es-CO" : locale,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": BUSINESS_ID },
        primaryImageOfPage: `${SITE_URL}/og.jpg`,
      },
    ],
  };
}

export function pageJsonLd(locale: Locale, page: PageKey, name: string, description: string, content: SiteContent) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, locale),
      websiteNode(locale),
      breadcrumb(locale, page, name),
      {
        "@type": page === "contacto" ? "ContactPage" : "WebPage",
        "@id": `${absoluteUrl(path(locale, page))}#webpage`,
        url: absoluteUrl(path(locale, page)),
        name,
        description,
        inLanguage: locale === "es" ? "es-CO" : locale,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": BUSINESS_ID },
      },
    ],
  };
}

export function galleryJsonLd(
  locale: Locale,
  category: GalleryCategory,
  photos: GalleryImage[],
  content: SiteContent,
) {
  const t = getDictionary(locale);
  const page = category;
  const name = t.gallery.metaTitles[category];
  const description = t.gallery.metaDescriptions[category];
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, locale),
      websiteNode(locale),
      breadcrumb(locale, page, t.gallery.titles[category]),
      {
        "@type": "ImageGallery",
        "@id": `${absoluteUrl(path(locale, page))}#gallery`,
        url: absoluteUrl(path(locale, page)),
        name,
        description,
        inLanguage: locale === "es" ? "es-CO" : locale,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": BUSINESS_ID },
        author: { "@id": PERSON_ID },
        associatedMedia: photos.slice(0, 24).map((photo) => ({
          "@type": "ImageObject",
          contentUrl: photo.src,
          name: photoAlt(photo, locale, t.gallery.titles[category]),
          caption: photoAlt(photo, locale, t.gallery.titles[category]),
          creator: { "@id": PERSON_ID },
        })),
      },
    ],
  };
}
