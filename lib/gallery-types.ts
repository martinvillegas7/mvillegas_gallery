import {
  GALLERY_CATEGORIES,
  type GalleryCategory,
} from "@/lib/categories";

export const MAX_HOME_IMAGES = 3;

export type FocalPoint = {
  x: number;
  y: number;
};

export const DEFAULT_FOCAL_POINT: FocalPoint = { x: 50, y: 50 };

export type GalleryImage = {
  id: number;
  src: string;
  alt: string;
  url: string;
  pathname: string;
  isHero: boolean;
  isHome: boolean;
  homeIndex: number | null;
  focalPoint: FocalPoint;
  tags: string[];
  // Medidas reales de la foto (solo en las páginas públicas, para el mosaico).
  width?: number;
  height?: number;
};

export type CategoryLayout = {
  order: string[];
  hero: string | null;
  home: string[];
  focalPoints: Record<string, FocalPoint>;
  tags: Record<string, string[]>;
  urls: Record<string, string>;
};

export type GalleryLayout = Record<GalleryCategory, CategoryLayout> & {
  // Sube en cada guardado. El admin lo manda de vuelta para no pisar
  // una foto recién añadida o borrada con una lista más vieja.
  updatedAt: number;
};

export function emptyCategoryLayout(): CategoryLayout {
  return {
    order: [],
    hero: null,
    home: [],
    focalPoints: {},
    tags: {},
    urls: {},
  };
}

export function emptyGalleryLayout(): GalleryLayout {
  return {
    naturaleza: emptyCategoryLayout(),
    retratos: emptyCategoryLayout(),
    eventos: emptyCategoryLayout(),
    viajes: emptyCategoryLayout(),
    updatedAt: 0,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function clampFocalPoint(point: FocalPoint): FocalPoint {
  return {
    x: Math.min(100, Math.max(0, point.x)),
    y: Math.min(100, Math.max(0, point.y)),
  };
}

export function parseFocalPoint(value: unknown): FocalPoint {
  if (!isRecord(value)) {
    return DEFAULT_FOCAL_POINT;
  }

  const x = typeof value.x === "number" && Number.isFinite(value.x) ? value.x : 50;
  const y = typeof value.y === "number" && Number.isFinite(value.y) ? value.y : 50;
  return clampFocalPoint({ x, y });
}

export function parseFocalPoints(value: unknown): Record<string, FocalPoint> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, FocalPoint> = {};
  for (const [pathname, point] of Object.entries(value)) {
    result[pathname] = parseFocalPoint(point);
  }
  return result;
}

export function normalizeTag(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

export function tagKey(value: string): string {
  return normalizeTag(value).toLocaleLowerCase("es");
}

export function parseTags(value: unknown): string[] {
  const raw = asStringArray(value)
    .map(normalizeTag)
    .filter(Boolean);

  const seen = new Set<string>();
  const tags: string[] = [];
  for (const tag of raw) {
    const key = tagKey(tag);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    tags.push(tag);
  }
  return tags;
}

export function parseTagsMap(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, string[]> = {};
  for (const [pathname, tags] of Object.entries(value)) {
    result[pathname] = parseTags(tags);
  }
  return result;
}

export function parseUrlMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) {
    return {};
  }

  const result: Record<string, string> = {};
  for (const [pathname, url] of Object.entries(value)) {
    if (typeof url === "string" && url.trim()) {
      result[pathname] = url.trim();
    }
  }
  return result;
}

export function uniquePhotoTags(photos: Array<{ tags: string[] }>): string[] {
  const seen = new Set<string>();
  const tags: string[] = [];
  for (const photo of photos) {
    for (const tag of photo.tags ?? []) {
      const key = tagKey(tag);
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      tags.push(tag);
    }
  }
  return tags.sort((a, b) => a.localeCompare(b, "es"));
}

export function canonicalTag(value: string, existing: string[]): string | null {
  const normalized = normalizeTag(value);
  if (!normalized) {
    return null;
  }

  const key = tagKey(normalized);
  return existing.find((tag) => tagKey(tag) === key) ?? normalized;
}

export function photoHasTag(photo: { tags: string[] }, selected: string): boolean {
  const key = tagKey(selected);
  return photo.tags.some((tag) => tagKey(tag) === key);
}

export function focalPointStyle(
  point: FocalPoint | undefined
): { objectPosition: string } {
  const { x, y } = point ?? DEFAULT_FOCAL_POINT;
  return { objectPosition: `${x}% ${y}%` };
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

export function parseCategoryLayout(value: unknown): CategoryLayout {
  if (!isRecord(value)) {
    return emptyCategoryLayout();
  }

  const home = asStringArray(value.home).slice(0, MAX_HOME_IMAGES);
  const hero =
    typeof value.hero === "string" && value.hero.trim()
      ? value.hero
      : null;

  return {
    order: asStringArray(value.order),
    hero,
    home,
    focalPoints: parseFocalPoints(value.focalPoints),
    tags: parseTagsMap(value.tags),
    urls: parseUrlMap(value.urls),
  };
}

export function parseGalleryLayout(value: unknown): GalleryLayout {
  const data = isRecord(value) ? value : {};
  const layout = emptyGalleryLayout();

  for (const category of GALLERY_CATEGORIES) {
    layout[category] = parseCategoryLayout(data[category]);
  }

  const updatedAt = data.updatedAt;
  layout.updatedAt =
    typeof updatedAt === "number" && Number.isFinite(updatedAt) ? updatedAt : 0;

  return layout;
}

export function parseImagesPayload(value: unknown): {
  images: GalleryImage[];
  updatedAt: number;
} {
  const updatedAt =
    isRecord(value) &&
    typeof value.updatedAt === "number" &&
    Number.isFinite(value.updatedAt)
      ? value.updatedAt
      : 0;

  return { images: parseGalleryImages(value), updatedAt };
}

export function parseGalleryImages(value: unknown): GalleryImage[] {
  if (!isRecord(value) || !Array.isArray(value.images)) {
    return [];
  }

  return value.images.flatMap((item, index) => {
    if (!isRecord(item)) {
      return [];
    }

    const src = typeof item.src === "string" ? item.src : "";
    const url = typeof item.url === "string" ? item.url : src;
    const pathname = typeof item.pathname === "string" ? item.pathname : "";
    const alt = typeof item.alt === "string" ? item.alt : "Fotografía";

    if (!src) {
      return [];
    }

    return [
      {
        id: typeof item.id === "number" ? item.id : index + 1,
        src,
        url,
        pathname,
        alt,
        isHero: item.isHero === true,
        isHome: item.isHome === true,
        homeIndex: typeof item.homeIndex === "number" ? item.homeIndex : null,
        focalPoint: parseFocalPoint(item.focalPoint),
        tags: parseTags(item.tags),
      },
    ];
  });
}

export function removePathFromLayout(
  layout: CategoryLayout,
  pathname: string
): CategoryLayout {
  const { [pathname]: _removed, ...focalPoints } = layout.focalPoints;
  const { [pathname]: _removedTags, ...tags } = layout.tags;
  const { [pathname]: _removedUrl, ...urls } = layout.urls;
  return {
    order: layout.order.filter((item) => item !== pathname),
    hero: layout.hero === pathname ? null : layout.hero,
    home: layout.home.filter((item) => item !== pathname),
    focalPoints,
    tags,
    urls,
  };
}

export function appendPathToLayout(
  layout: CategoryLayout,
  pathname: string,
  url?: string
): CategoryLayout {
  const urls = url
    ? { ...layout.urls, [pathname]: url }
    : layout.urls;

  if (layout.order.includes(pathname)) {
    return url ? { ...layout, urls } : layout;
  }

  return {
    ...layout,
    order: [...layout.order, pathname],
    urls,
  };
}
