import { isGalleryCategory } from "@/lib/categories";

// Tope del archivo ya comprimido. Por debajo del límite de 4.5 MB de Vercel.
export const MAX_UPLOAD_BYTES = Math.floor(1.5 * 1024 * 1024);

export function isDeletableImagePath(pathname: string): boolean {
  const [category] = pathname.split("/");
  return Boolean(category && isGalleryCategory(category));
}
