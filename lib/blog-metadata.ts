import type { Metadata } from "next";
import { BLOG_INDEX_PATH, type BlogPost } from "@/lib/blog-types";
import { absoluteUrl, getDictionary, SITE_URL } from "@/lib/i18n";

const INDEX_TITLE = "Blog · Fotografía de fauna, equipo y consejos · Martín Villegas";
const INDEX_DESCRIPTION =
  "Artículos de Martín Villegas Aristizábal sobre fotografía de fauna, equipo, consejos y el oficio en Medellín y Colombia.";

export function blogIndexMetadata(): Metadata {
  const t = getDictionary("es").meta;
  return {
    title: INDEX_TITLE,
    description: INDEX_DESCRIPTION,
    alternates: { canonical: BLOG_INDEX_PATH },
    openGraph: {
      title: INDEX_TITLE,
      description: INDEX_DESCRIPTION,
      url: absoluteUrl(BLOG_INDEX_PATH),
      siteName: t.siteName,
      locale: t.ogLocale,
      type: "website",
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: t.ogAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: INDEX_TITLE,
      description: INDEX_DESCRIPTION,
      images: ["/og.jpg"],
    },
  };
}

export function blogPostMetadata(post: BlogPost): Metadata {
  const t = getDictionary("es").meta;
  const url = `${BLOG_INDEX_PATH}/${post.slug}`;
  const title = `${post.title} · Martín Villegas`;
  const description = post.excerpt || INDEX_DESCRIPTION;
  const image = post.cover?.url || `${SITE_URL}/og.jpg`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url: absoluteUrl(url),
      siteName: t.siteName,
      locale: t.ogLocale,
      type: "article",
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      modifiedTime: new Date(post.updatedAt).toISOString(),
      authors: ["Martín Villegas Aristizábal"],
      tags: post.tags,
      images: [{ url: image, alt: post.cover?.alt || post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
