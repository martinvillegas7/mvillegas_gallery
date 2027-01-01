import type { GalleryCategory } from "@/lib/categories";
import type { GalleryImage } from "@/lib/gallery-types";
import { photoDescription } from "@/lib/photo-descriptions";
import type { SiteContent } from "@/lib/site-content-types";

type Galleries = Record<GalleryCategory, GalleryImage[]>;

// Mismos archivos que el portafolio de mascotas del inicio.
export const PET_FILE_HINTS = [
  "dsc07543",
  "dsc08074",
  "dsc07695",
  "dsc07915",
  "dsc07739",
  "dsc07939",
  "dsc07773",
  "dsc07818",
] as const;

const PET_PATH = /perro|corgi|salchicha|dachshund|mascota|(^|\/)pets?[-_/]|gato|cat-/i;
const PET_TEXT =
  /\b(perro|perra|corgi|salchicha|dachshund|mascota|gato|gata|dog|dogs|cat|cats|teckel|chien|chienne|chat|chatte)\b/i;

export function isPetPhoto(image: GalleryImage): boolean {
  if (PET_PATH.test(image.pathname) || PET_FILE_HINTS.some((file) => image.pathname.includes(file))) {
    return true;
  }
  const described = photoDescription(image.pathname, "es") ?? image.alt;
  return PET_TEXT.test(described);
}

export function petPhotosFromGalleries(galleries: Galleries): GalleryImage[] {
  const seen = new Set<string>();
  const photos: GalleryImage[] = [];
  for (const category of ["eventos", "retratos", "naturaleza", "viajes"] as const) {
    for (const image of galleries[category] ?? []) {
      if (!isPetPhoto(image) || seen.has(image.pathname)) continue;
      seen.add(image.pathname);
      photos.push(image);
    }
  }
  return photos;
}

// Fotos de la página /mascotas: la selección del portafolio, si existe, y
// después cualquier otra foto de perro que ya esté en la galería pública.
export function listPetPhotos(galleries: Galleries, content: Pick<SiteContent, "lists">): GalleryImage[] {
  const all = Object.values(galleries).flat();
  const byPath = new Map(all.map((image) => [image.pathname, image]));
  const selected: GalleryImage[] = [];
  const seen = new Set<string>();

  for (const pathname of content.lists["portfolio-mascotas"] ?? []) {
    const image = byPath.get(pathname);
    if (!image || seen.has(pathname)) continue;
    seen.add(pathname);
    selected.push(image);
  }

  for (const image of petPhotosFromGalleries(galleries)) {
    if (seen.has(image.pathname)) continue;
    seen.add(image.pathname);
    selected.push(image);
  }

  return dedupePetPhotos(selected);
}

export function dedupePetPhotos(
  photos: GalleryImage[],
  hashes: { pathname: string; blobHash?: string | null; originalHash?: string | null }[] = [],
): GalleryImage[] {
  const hashByPath = new Map(hashes.map((entry) => [entry.pathname, entry]));
  const seen = new Set<string>();
  const unique: GalleryImage[] = [];

  for (const photo of photos) {
    const keys = [photo.src, photo.url, photo.pathname].filter(Boolean);
    const hash = hashByPath.get(photo.pathname);
    if (hash?.blobHash) keys.push(`hash:${hash.blobHash}`);
    if (hash?.originalHash) keys.push(`hash:${hash.originalHash}`);
    if (keys.some((key) => seen.has(key))) continue;
    for (const key of keys) seen.add(key);
    unique.push(photo);
  }

  return unique;
}

export function automaticPetPhotos(galleries: Galleries): GalleryImage[] {
  return PET_FILE_HINTS.map((file) =>
    galleries.eventos.find((image) => image.pathname.includes(`eventos/${file}`)),
  ).filter((image): image is GalleryImage => Boolean(image));
}
