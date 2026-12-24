import { photoDescription } from "@/lib/photo-descriptions";
import { altFromPathname } from "@/lib/slugify";
import type { Locale } from "@/lib/i18n";

// Sirve las fotos del Blob a través del optimizador de imágenes de Vercel,
// que las entrega en el tamaño justo y en formatos modernos (WebP/AVIF).
// Solo se usan anchos de la lista por defecto de Next (deviceSizes) y q=75.
const WIDTHS = [640, 1080, 1920] as const;

export function optimizedSrc(src: string, width: (typeof WIDTHS)[number] = 1080) {
  if (!/^https?:\/\//.test(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=75`;
}

export function optimizedSrcSet(src: string) {
  if (!/^https?:\/\//.test(src)) return undefined;
  return WIDTHS.map((w) => `${optimizedSrc(src, w)} ${w}w`).join(", ");
}

// Texto alternativo de una foto: la descripción escrita en
// lib/photo-descriptions.ts; si no hay, el texto del panel /admin (solo en
// español y si no es el nombre del archivo); si no, una descripción genérica.
export function photoAlt(photo: { src: string; alt?: string; pathname?: string }, locale: Locale, fallback: string) {
  const described = photoDescription(photo.src, locale) ?? (photo.pathname ? photoDescription(photo.pathname, locale) : null);
  if (described) return described;
  const alt = (photo.alt ?? "").trim();
  const fromPath = altFromPathname(photo.pathname || photo.src);
  const looksLikeFilename =
    /^(\d{8}\s*)?_?dsc\s?\d+/i.test(alt) ||
    /^[0-9a-f]{6,}/i.test(alt) ||
    /^\d+\s/.test(alt) ||
    /sin recorte/i.test(alt) ||
    alt.toLowerCase() === fromPath.toLowerCase();
  return !alt || looksLikeFilename || locale !== "es" ? fallback : alt;
}
