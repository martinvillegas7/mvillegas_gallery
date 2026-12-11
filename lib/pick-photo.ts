import type { GalleryCategory } from "@/lib/categories";
import type { GalleryImage } from "@/lib/gallery-types";

type Galleries = Record<GalleryCategory, GalleryImage[]>;

// Busca una foto por su archivo (p. ej. "eventos/dsc6470"). Si ya no está en
// la galería, usa la principal de la categoría o la primera disponible.
export function pickPhoto(
  galleries: Galleries,
  category: GalleryCategory,
  file: string,
  skip: GalleryImage[] = [],
): GalleryImage | null {
  const images = galleries[category] ?? [];
  const available = images.filter((image) => !skip.includes(image));
  return (
    available.find((image) => image.pathname.includes(file)) ??
    available.find((image) => image.isHero) ??
    available[0] ??
    null
  );
}
