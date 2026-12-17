import { GALLERY_CATEGORIES, type GalleryCategory } from "@/lib/categories";
import { fetchBlobJson, mutateBlobJson, StaleBlobWriteError } from "@/lib/blob-json";
import { GALLERY_CACHE_TAG, revalidateGalleryCache } from "@/lib/gallery-cache";
import {
  appendPathToLayout,
  emptyGalleryLayout,
  parseGalleryLayout,
  removePathFromLayout,
  type CategoryLayout,
  type GalleryLayout,
} from "@/lib/gallery-types";

export { StaleBlobWriteError };

export const GALLERY_LAYOUT_PATH = "gallery-layout.json";

export function allLayoutPathnames(layout: GalleryLayout): Set<string> {
  const paths = new Set<string>();
  for (const category of GALLERY_CATEGORIES) {
    for (const pathname of layout[category].order) {
      paths.add(pathname);
    }
  }
  return paths;
}

export async function getGalleryLayout(options?: {
  fresh?: boolean;
}): Promise<GalleryLayout> {
  const data = await fetchBlobJson(GALLERY_LAYOUT_PATH, {
    fresh: options?.fresh,
    tag: GALLERY_CACHE_TAG,
  });

  if (data == null) {
    return emptyGalleryLayout();
  }

  return parseGalleryLayout(data);
}

export async function mutateGalleryLayout(
  mutator: (layout: GalleryLayout) => GalleryLayout,
): Promise<GalleryLayout> {
  const layout = await mutateBlobJson(
    GALLERY_LAYOUT_PATH,
    emptyGalleryLayout(),
    parseGalleryLayout,
    (current) => {
      const next = mutator(current);
      next.updatedAt = Date.now();
      return next;
    },
  );
  revalidateGalleryCache();
  return layout;
}

export async function updateCategoryLayout(
  category: GalleryCategory,
  updater: (current: CategoryLayout) => CategoryLayout,
): Promise<GalleryLayout> {
  return mutateGalleryLayout((layout) => {
    layout[category] = updater(layout[category]);
    return layout;
  });
}

export async function appendImageToLayout(
  category: GalleryCategory,
  pathname: string,
  url: string,
): Promise<GalleryLayout> {
  return updateCategoryLayout(category, (current) =>
    appendPathToLayout(current, pathname, url),
  );
}

export async function removeImageFromLayout(
  category: GalleryCategory,
  pathname: string,
): Promise<GalleryLayout> {
  return updateCategoryLayout(category, (current) =>
    removePathFromLayout(current, pathname),
  );
}
