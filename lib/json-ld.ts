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
import { BLOG_INDEX_PATH, type BlogPost } from "@/lib/blog-types";
import { markdownPlainText } from "@/lib/markdown";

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

export function petsJsonLd(locale: Locale, photos: GalleryImage[], content: SiteContent) {
  const t = getDictionary(locale);
  const page = "mascotas" as const;
  const url = absoluteUrl(path(locale, page));
  const name = t.pets.metaTitle;
  const description = t.pets.metaDescription;
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, locale),
      websiteNode(locale),
      breadcrumb(locale, page, t.pets.title),
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: t.pets.serviceName,
        serviceType: t.pets.serviceType,
        description,
        url,
        provider: { "@id": BUSINESS_ID },
        areaServed: [
          { "@type": "City", name: "Medellín" },
          { "@type": "Country", name: "Colombia" },
        ],
        image: photos.slice(0, 8).map((photo) => photo.src),
      },
      {
        "@type": "ImageGallery",
        "@id": `${url}#gallery`,
        url,
        name,
        description,
        inLanguage: locale === "es" ? "es-CO" : locale,
        isPartOf: { "@id": WEBSITE_ID },
        about: { "@id": `${url}#service` },
        author: { "@id": PERSON_ID },
        associatedMedia: photos.slice(0, 24).map((photo) => ({
          "@type": "ImageObject",
          contentUrl: photo.src,
          name: photoAlt(photo, locale, t.pets.heading),
          caption: photoAlt(photo, locale, t.pets.heading),
          creator: { "@id": PERSON_ID },
        })),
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

function blogBreadcrumb(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(items[items.length - 1]?.path ?? BLOG_INDEX_PATH)}#breadcrumb`,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function blogIndexJsonLd(posts: BlogPost[], content: SiteContent) {
  const url = absoluteUrl(BLOG_INDEX_PATH);
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, "es"),
      websiteNode("es"),
      blogBreadcrumb([
        { name: getDictionary("es").meta.siteName, path: "/" },
        { name: "Blog", path: BLOG_INDEX_PATH },
      ]),
      {
        "@type": "Blog",
        "@id": `${url}#blog`,
        url,
        name: "Blog de Martín Villegas Aristizábal",
        description:
          "Artículos de Martín Villegas Aristizábal sobre fotografía de fauna, equipo, consejos y el oficio en Medellín y Colombia.",
        inLanguage: "es-CO",
        isPartOf: { "@id": WEBSITE_ID },
        author: { "@id": PERSON_ID },
        publisher: { "@id": PERSON_ID },
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: absoluteUrl(`${BLOG_INDEX_PATH}/${post.slug}`),
          datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
          description: post.excerpt,
        })),
      },
    ],
  };
}

export function blogPostJsonLd(post: BlogPost, content: SiteContent) {
  const path = `${BLOG_INDEX_PATH}/${post.slug}`;
  const url = absoluteUrl(path);
  const image = post.cover?.url || `${SITE_URL}/og.jpg`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      personNode(content),
      businessNode(content, "es"),
      websiteNode("es"),
      blogBreadcrumb([
        { name: getDictionary("es").meta.siteName, path: "/" },
        { name: "Blog", path: BLOG_INDEX_PATH },
        { name: post.title, path },
      ]),
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.excerpt,
        image,
        datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
        dateModified: new Date(post.updatedAt).toISOString(),
        inLanguage: "es-CO",
        keywords: [post.category, ...post.tags].filter(Boolean).join(", "),
        author: {
          "@type": "Person",
          "@id": PERSON_ID,
          name: "Martín Villegas Aristizábal",
          url: SITE_URL,
        },
        publisher: {
          "@type": "Person",
          "@id": PERSON_ID,
          name: "Martín Villegas Aristizábal",
          logo: {
            "@type": "ImageObject",
            url: `${SITE_URL}/logo-martin-villegas.png`,
          },
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": url,
        },
        articleBody: markdownPlainText(post.body).slice(0, 5000),
        isPartOf: { "@id": `${absoluteUrl(BLOG_INDEX_PATH)}#blog` },
      },
    ],
  };
}
