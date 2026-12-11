import Link from "next/link";
import ScrollReveal from "@/components/scroll-reveal";
import {
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  type GalleryCategory,
} from "@/lib/categories";
import { focalPointStyle, type GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";

const CATEGORY_SUBTITLES: Record<GalleryCategory, string> = {
  naturaleza: "Fauna y aves de África, Europa y Colombia",
  retratos: "Personas, miradas y gestos",
  eventos: "Celebraciones, desfiles y moda en la calle",
  viajes: "Ciudades, castillos y lugares",
};

type SelectionProps = {
  galleries: Record<GalleryCategory, GalleryImage[]>;
};

// Portada de cada serie: la foto marcada como principal en /admin.
function coverOf(images: GalleryImage[]) {
  return images.find((image) => image.isHero) ?? images[0] ?? null;
}

// Selección del inicio: las fotos marcadas "inicio" en /admin de cada serie
// (o las primeras, si no hay marcadas), intercaladas entre series.
function homeSelection(galleries: Record<GalleryCategory, GalleryImage[]>) {
  const perCategory = GALLERY_CATEGORIES.map((slug) => {
    const images = galleries[slug] ?? [];
    const marked = images
      .filter((image) => image.isHome)
      .sort((a, b) => (a.homeIndex ?? 0) - (b.homeIndex ?? 0));
    const cover = coverOf(images);
    return [...marked, ...images.filter((image) => !image.isHome && image !== cover)]
      .slice(0, 2)
      .map((image) => ({ image, slug }));
  });
  const result: { image: GalleryImage; slug: GalleryCategory }[] = [];
  for (let round = 0; round < 2; round += 1) {
    for (const list of perCategory) {
      if (list[round]) result.push(list[round]);
    }
  }
  return result;
}

const Selection = ({ galleries }: SelectionProps) => {
  const selection = homeSelection(galleries);

  return (
    <>
      <section id="portfolio" className="w-full pt-24 md:pt-32 px-4 sm:px-6 lg:px-14">
        <div className="max-w-[1440px] mx-auto">
          <ScrollReveal>
            <p className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-5">
              Series
            </p>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 md:gap-x-8 gap-y-10">
            {GALLERY_CATEGORIES.map((slug, index) => {
              const images = galleries[slug] ?? [];
              const cover = coverOf(images);
              return (
                <ScrollReveal key={slug} delay={index * 80}>
                  <Link href={`/${slug}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden bg-muted">
                      {cover && (
                        <img
                          src={optimizedSrc(cover.src, 640)}
                          srcSet={optimizedSrcSet(cover.src)}
                          sizes="(min-width: 1024px) 25vw, 50vw"
                          alt={photoAlt(cover.alt, GALLERY_CATEGORY_LABELS[slug])}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                          style={focalPointStyle(cover.focalPoint)}
                          loading="lazy"
                        />
                      )}
                    </div>
                    <h2 className="font-serif font-medium text-2xl md:text-3xl mt-4 mb-1">
                      {GALLERY_CATEGORY_LABELS[slug]}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {CATEGORY_SUBTITLES[slug]} · {images.length} fotos
                    </p>
                  </Link>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {selection.length > 0 && (
        <section className="w-full pt-24 md:pt-32 px-4 sm:px-6 lg:px-14">
          <div className="max-w-[1440px] mx-auto">
            <ScrollReveal>
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6 md:mb-8">
                <h2 className="font-serif font-normal text-4xl md:text-[44px]">Selección</h2>
                <p className="text-sm text-muted-foreground">
                  Fotos completas, sin recortes.
                </p>
              </div>
            </ScrollReveal>
            <div className="columns-2 lg:columns-3 gap-3 md:gap-4">
              {selection.map(({ image, slug }) => (
                <Link
                  key={image.src}
                  href={`/${slug}`}
                  className="block mb-3 md:mb-4 break-inside-avoid group"
                >
                  <img
                    src={optimizedSrc(image.src, 1080)}
                    srcSet={optimizedSrcSet(image.src)}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    alt={photoAlt(image.alt, GALLERY_CATEGORY_LABELS[slug])}
                    className="w-full h-auto block transition-opacity duration-500 group-hover:opacity-90"
                    loading="lazy"
                  />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
};

export default Selection;
