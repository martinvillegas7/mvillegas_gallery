import Link from "next/link";
import Photo from "@/components/photo";
import WhatsappButton, { BUTTON_DARK } from "@/components/whatsapp-button";
import type { GalleryImage } from "@/lib/gallery-types";
import { getDictionary, type Locale } from "@/lib/i18n";

type HeroProps = {
  main: GalleryImage | null;
  side: [GalleryImage | null, GalleryImage | null];
  locale: Locale;
};

const Hero = ({ main, side, locale }: HeroProps) => {
  const t = getDictionary(locale).hero;
  return (
    <section id="hero" className="w-full pt-28 md:pt-32 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 lg:gap-14 items-center">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-6">
            {t.eyebrow}
          </p>
          <h1 className="font-serif text-[42px] sm:text-6xl xl:text-[76px] leading-[1.02] mb-6 text-balance">
            {t.titleStart} <em className="italic">{t.titleEm}</em> {t.titleEnd}
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md mb-8">
            {t.subtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="#portafolio" className={BUTTON_DARK}>
              {t.portfolio}
            </Link>
            <WhatsappButton label={t.write} message={getDictionary(locale).whatsappDefault} variant="light" />
          </div>
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-3 md:gap-4 h-[460px] sm:h-[560px] lg:h-[min(680px,calc(100dvh-9rem))]">
          <Photo
            photo={main}
            alt="Invitada en Paris Fashion Week" locale={locale}
            sizes="(min-width: 1024px) 38vw, 66vw"
            className="h-full"
            priority
          />
          <div className="grid grid-rows-2 gap-3 md:gap-4 min-h-0">
            <Photo photo={side[0]} alt="Perro salchicha con corona" locale={locale} sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" priority />
            <Photo photo={side[1]} alt="Retrato en París" locale={locale} sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" priority />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
