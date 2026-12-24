import type { GalleryImage } from "@/lib/gallery-types";

// Tamaño (ancho y alto) de cada foto, leído de la cabecera del JPEG. Sirve
// para armar el mosaico sin huecos. Se guarda en memoria: una URL del Blob
// nunca cambia de contenido.
const cache = new Map<string, { width: number; height: number } | null>();

function jpegSize(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i += 1;
      continue;
    }
    const marker = bytes[i + 1];
    if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      i += 2;
      continue;
    }
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    const isSof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (isSof) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6];
      const width = (bytes[i + 7] << 8) | bytes[i + 8];
      return width && height ? { width, height } : null;
    }
    i += 2 + length;
  }
  return null;
}

async function sizeOf(url: string) {
  const cached = cache.get(url);
  if (cached) return cached;
  let size: { width: number; height: number } | null = null;
  for (const end of [65535, 524287]) {
    try {
      const response = await fetch(url, {
        headers: { Range: `bytes=0-${end}` },
        // Las fotos del Blob no cambian de URL: se puede cachear el tamaño
        // y dejar que el inicio y las galerías se regeneren cada 5 minutos.
        next: { revalidate: 2592000 },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) break;
      size = jpegSize(new Uint8Array(await response.arrayBuffer()));
      if (size) break;
    } catch {
      break;
    }
  }
  // Solo se guardan los tamaños leídos; si falló, se intenta en la próxima visita.
  if (size) cache.set(url, size);
  return size;
}

export async function withSizes(images: GalleryImage[]): Promise<GalleryImage[]> {
  return Promise.all(
    images.map(async (image) => {
      const size = await sizeOf(image.src);
      return size ? { ...image, width: size.width, height: size.height } : image;
    }),
  );
}
