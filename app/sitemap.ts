import type { MetadataRoute } from "next";
import { getPublishedPosts } from "@/lib/blog";
import { BLOG_INDEX_PATH } from "@/lib/blog-types";
import { absoluteUrl, LOCALES, ROUTES, type PageKey } from "@/lib/i18n";

const PRIORITY: Record<PageKey, number> = {
  home: 1,
  eventos: 0.8,
  retratos: 0.8,
  naturaleza: 0.8,
  viajes: 0.8,
  mascotas: 0.8,
  impresiones: 0.7,
  contacto: 0.6,
};

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = (Object.keys(ROUTES) as PageKey[]).flatMap((page) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(ROUTES[page][locale]),
      changeFrequency: "monthly" as const,
      priority: locale === "es" ? PRIORITY[page] : Number((PRIORITY[page] - 0.1).toFixed(1)),
      alternates: {
        languages: {
          es: absoluteUrl(ROUTES[page].es),
          en: absoluteUrl(ROUTES[page].en),
          fr: absoluteUrl(ROUTES[page].fr),
          "x-default": absoluteUrl(ROUTES[page].es),
        },
      },
    })),
  );

  const posts = await getPublishedPosts();
  const blogIndex = {
    url: absoluteUrl(BLOG_INDEX_PATH),
    changeFrequency: "weekly" as const,
    priority: 0.7,
  };
  const articles = posts.map((post) => ({
    url: absoluteUrl(`${BLOG_INDEX_PATH}/${post.slug}`),
    lastModified: new Date(post.updatedAt),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...pages, blogIndex, ...articles];
}
