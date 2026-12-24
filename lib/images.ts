import { altFromPathname } from "@/lib/slugify";
import { photoDescription } from "@/lib/photo-descriptions";
import { getBlobPublicUrl } from "@/lib/blob-public-url";
import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
} from "@/lib/categories";
import {
  DEFAULT_FOCAL_POINT,
  emptyCategoryLayout,
  type CategoryLayout,
  type GalleryImage,
  type GalleryLayout,
} from "@/lib/gallery-types";
import { getGalleryLayout } from "@/lib/gallery-layout";

export type { GalleryImage };
export { isDeletableImagePath } from "@/lib/image-paths";

const IMAGE_EXTENSIONS = /\.(jpe?g|png|gif|webp)$/i;

function imagesFromLayout(layout: CategoryLayout): GalleryImage[] {
  const seen = new Set<string>();
  const pathnames: string[] = [];

  for (const pathname of layout.order) {
    if (!pathname || seen.has(pathname) || !IMAGE_EXTENSIONS.test(pathname)) {
      continue;
    }
    seen.add(pathname);
    pathnames.push(pathname);
  }

  return pathnames.map((pathname, index) => {
    const url = layout.urls[pathname] || getBlobPublicUrl(pathname);
    const homeIndex = layout.home.indexOf(pathname);
    return {
      id: index + 1,
      src: url,
      url,
      pathname,
      alt: photoDescription(pathname, "es") ?? altFromPathname(pathname),
      isHero: layout.hero === pathname,
      isHome: homeIndex >= 0,
      homeIndex: homeIndex >= 0 ? homeIndex : null,
      focalPoint: layout.focalPoints[pathname] ?? DEFAULT_FOCAL_POINT,
      tags: layout.tags?.[pathname] ?? [],
    };
  });
}

export function imagesForCategory(
  layout: GalleryLayout,
  category: GalleryCategory,
): GalleryImage[] {
  return imagesFromLayout(layout[category] ?? emptyCategoryLayout());
}

export async function listCategoryImages(
  category: GalleryCategory,
  options?: { fresh?: boolean }
): Promise<GalleryImage[]> {
  const layout = await getGalleryLayout(options);
  return imagesForCategory(layout, category);
}

export async function listAllCategoryImages(options?: {
  fresh?: boolean;
}): Promise<Record<GalleryCategory, GalleryImage[]>> {
  const layout = await getGalleryLayout(options);
  return Object.fromEntries(
    GALLERY_CATEGORIES.map((category) => [
      category,
      imagesForCategory(layout, category),
    ])
  ) as Record<GalleryCategory, GalleryImage[]>;
}
