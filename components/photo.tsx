import { focalPointStyle, type GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";
import type { Locale } from "@/lib/i18n";

type PhotoProps = {
  photo: GalleryImage | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
  eager?: boolean;
  locale?: Locale;
};

// Foto que llena su caja (object-cover) respetando el punto focal de /admin.
export default function Photo({ photo, alt, sizes, className = "", priority = false, eager = false, locale = "es" }: PhotoProps) {
  const loadEager = priority || eager;
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-muted ${className}`}>
      {photo && (
        <img
          src={optimizedSrc(photo.src, 1080)}
          srcSet={optimizedSrcSet(photo.src)}
          sizes={sizes}
          alt={photoAlt(photo, locale, alt)}
          className="absolute inset-0 w-full h-full object-cover"
          style={focalPointStyle(photo.focalPoint)}
          loading={loadEager ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding={priority ? "sync" : "async"}
        />
      )}
    </div>
  );
}
