import Link from "next/link";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";
import { focalPointStyle, type GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";

type HeroProps = {
  title?: string;
  subtitle?: string;
  photo?: GalleryImage | null;
};

// "Bienvenidos" era el título de la plantilla anterior; en el diseño nuevo
// el titular dice qué fotografía Martín.
const LEGACY_TITLES = ["bienvenidos", "bienvenido"];

const Hero = ({
  title = DEFAULT_SITE_CONTENT.hero.title,
  subtitle = DEFAULT_SITE_CONTENT.hero.subtitle,
  photo = null,
}: HeroProps) => {
  const heading = LEGACY_TITLES.includes(title.trim().toLowerCase())
    ? DEFAULT_SITE_CONTENT.hero.title
    : title;

  return (
    <section id="hero" className="w-full pt-24 md:pt-28 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto">
        <div className="relative w-full aspect-[4/5] sm:aspect-[16/9] max-h-[68vh] bg-muted overflow-hidden">
          {photo && (
            <img
              src={optimizedSrc(photo.src, 1920)}
              srcSet={optimizedSrcSet(photo.src)}
              sizes="100vw"
              alt={photoAlt(photo.alt, "Fotografía de naturaleza de Martín Villegas")}
              className="absolute inset-0 w-full h-full object-cover"
              style={focalPointStyle(photo.focalPoint)}
              fetchPriority="high"
            />
          )}
        </div>
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-16 pt-8 md:pt-10">
          <h1 className="font-serif font-normal text-4xl sm:text-5xl lg:text-[64px] leading-[1.05] max-w-3xl text-balance">
            {heading}
          </h1>
          <p className="text-muted-foreground text-base leading-relaxed max-w-sm lg:pt-2">
            {subtitle}{" "}
            <Link href="#about" className="text-foreground border-b border-foreground">
              Sobre mí
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
