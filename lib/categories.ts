export const GALLERY_CATEGORIES = [
  "naturaleza",
  "retratos",
  "eventos",
  "viajes",
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const GALLERY_CATEGORY_LABELS: Record<GalleryCategory, string> = {
  naturaleza: "Naturaleza",
  retratos: "Retratos",
  eventos: "Eventos",
  viajes: "Viajes y arquitectura",
};

export function isGalleryCategory(value: string): value is GalleryCategory {
  return (GALLERY_CATEGORIES as readonly string[]).includes(value);
}
