import Link from "next/link";
import Photo from "@/components/photo";
import WhatsappButton from "@/components/whatsapp-button";
import type { GalleryImage } from "@/lib/gallery-types";

type HeroProps = {
  main: GalleryImage | null;
  side: [GalleryImage | null, GalleryImage | null];
};

const Hero = ({ main, side }: HeroProps) => {
  return (
    <section id="hero" className="w-full pt-28 md:pt-32 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 lg:gap-14 items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-6">
            Medellín · París · Fotografía
          </p>
          <h1 className="font-serif text-[42px] sm:text-6xl xl:text-[76px] leading-[1.02] mb-6 text-balance">
            Fotógrafo de eventos, retratos y <em className="italic">mascotas</em> en Medellín.
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md mb-8">
            Fotos naturales y con estilo que cuentan tu evento o tu historia. Entrega rápida en
            galería privada, lista para compartir.
          </p>
          <div className="flex flex-wrap gap-3 mb-10">
            <WhatsappButton />
            <Link
              href="#servicios"
              className="inline-flex items-center px-6 py-3.5 border border-foreground text-sm font-medium hover:bg-foreground hover:text-background transition-colors"
            >
              Ver servicios
            </Link>
          </div>
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground border-t border-border pt-5">
            Street style en Paris Fashion Week · Fauna en Uganda y Tanzania
          </p>
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-3 md:gap-4 h-[460px] sm:h-[560px] lg:h-[min(680px,calc(100dvh-9rem))]">
          <Photo
            photo={main}
            alt="Invitada en Paris Fashion Week"
            sizes="(min-width: 1024px) 38vw, 66vw"
            className="h-full"
            priority
          />
          <div className="grid grid-rows-2 gap-3 md:gap-4 min-h-0">
            <Photo photo={side[0]} alt="Perro salchicha con corona" sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" priority />
            <Photo photo={side[1]} alt="Retrato en París" sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" priority />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
