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

// Las fotos se suben con el nombre del archivo (p. ej. "dsc5324") como texto
// alternativo. Si es así, se usa una descripción genérica de la categoría.
export function photoAlt(alt: string, fallback: string) {
  const looksLikeFilename = /^(\d{8}\s*)?_?dsc\s?\d+/i.test(alt.trim()) || /^[0-9a-f]{6,}/i.test(alt.trim());
  return !alt.trim() || looksLikeFilename ? fallback : alt;
}
