import { fetchBlobJson, mutateBlobJson } from "@/lib/blob-json";
import {
  SITE_CONTENT_CACHE_TAG,
  revalidateSiteContentCache,
} from "@/lib/gallery-cache";
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
} from "@/lib/site-content-types";

export {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  instagramProfileUrl,
  siteText,
  textProps,
  type TextProps,
  type ExtraSocial,
  type SiteContent,
} from "@/lib/site-content-types";

export const SITE_CONTENT_PATH = "site-content.json";

export async function getSiteContent(options?: {
  fresh?: boolean;
}): Promise<SiteContent> {
  const data = await fetchBlobJson(SITE_CONTENT_PATH, {
    fresh: options?.fresh,
    tag: SITE_CONTENT_CACHE_TAG,
  });

  return mergeSiteContent(data ?? {});
}

export async function updateSiteContent(
  mutator: (current: SiteContent) => SiteContent,
): Promise<SiteContent> {
  const content = await mutateBlobJson(
    SITE_CONTENT_PATH,
    DEFAULT_SITE_CONTENT,
    (data) => mergeSiteContent(data),
    (current) => {
      const next = mutator(current);
      next.updatedAt = Date.now();
      return next;
    },
  );
  revalidateSiteContentCache();
  return content;
}
