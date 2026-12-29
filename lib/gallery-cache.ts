import { revalidatePath, revalidateTag } from "next/cache";
import { LOCALES, ROUTES, type PageKey } from "@/lib/i18n";

export const GALLERY_CACHE_TAG = "gallery";
export const SITE_CONTENT_CACHE_TAG = "site-content";
export const BLOG_CACHE_TAG = "blog";

// Cada idioma tiene su propio layout raíz, así que hay que invalidar las
// tres webs. Si no, en inglés o francés la foto borrada seguía apareciendo.
function revalidateAllPages() {
  const pages = Object.keys(ROUTES) as PageKey[];
  for (const locale of LOCALES) {
    revalidatePath(ROUTES.home[locale], "layout");
    for (const page of pages) {
      revalidatePath(ROUTES[page][locale]);
    }
  }
}

export function revalidateGalleryCache() {
  revalidateTag(GALLERY_CACHE_TAG, { expire: 0 });
  revalidateAllPages();
}

export function revalidateSiteContentCache() {
  revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
  revalidateAllPages();
}

export function revalidateBlogCache() {
  revalidateTag(BLOG_CACHE_TAG, { expire: 0 });
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}
