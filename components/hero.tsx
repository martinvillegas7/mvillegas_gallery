import Link from "next/link";
import Photo from "@/components/photo";
import WhatsappButton, { BUTTON_DARK } from "@/components/whatsapp-button";
import { EditablePhoto, EditableText } from "@/components/admin/edit-mode";
import type { GalleryImage } from "@/lib/gallery-types";
import type { TextProps } from "@/lib/site-content-types";
import { getDictionary, type Locale } from "@/lib/i18n";

type HeroProps = {
  // Las 3 fotos de la portada: la primera va grande.
  photos: (GalleryImage | null)[];
  fallbacks: (GalleryImage | null)[];
  locale: Locale;
  eyebrow: TextProps;
  title: TextProps;
  subtitle: TextProps;
};

const Hero = ({ photos, fallbacks, locale, eyebrow, title, subtitle }: HeroProps) => {
  const t = getDictionary(locale).hero;
  const [main = null, second = null, third = null] = photos;
  return (
    <section id="hero" className="w-full pt-28 md:pt-32 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-[5fr_7fr] gap-10 lg:gap-14 items-center">
        <div>
          <EditableText {...eyebrow} as="p" className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-6" />
          <EditableText
            {...title}
            as="h1"
            italics
            className="font-serif text-[42px] sm:text-6xl xl:text-[76px] leading-[1.02] mb-8 text-balance"
          />
          <EditableText
            {...subtitle}
            as="p"
            optional
            multiline
            label="Editar subtítulo (opcional)"
            className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md -mt-2 mb-8"
          />
          <div className="flex flex-wrap gap-3">
            <Link href="#portafolio" className={BUTTON_DARK}>
              {t.portfolio}
            </Link>
            <WhatsappButton label={t.write} message={getDictionary(locale).whatsappDefault} variant="light" />
          </div>
        </div>

        <div className="grid grid-cols-[2fr_1fr] gap-3 md:gap-4 h-[460px] sm:h-[560px] lg:h-[min(680px,calc(100dvh-9rem))]">
          <EditablePhoto slot="hero-1" current={main?.pathname} fallback={fallbacks[0] ?? null} className="h-full min-h-0" label="Cambiar la foto grande de la portada">
            <Photo photo={main} alt={getDictionary(locale).hero.title} locale={locale} sizes="(min-width: 1024px) 38vw, 66vw" className="h-full" priority />
          </EditablePhoto>
          <div className="grid grid-rows-2 gap-3 md:gap-4 min-h-0">
            <EditablePhoto slot="hero-2" current={second?.pathname} fallback={fallbacks[1] ?? null} className="h-full min-h-0" label="Cambiar foto de la portada">
              <Photo photo={second} alt={getDictionary(locale).hero.title} locale={locale} sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" eager />
            </EditablePhoto>
            <EditablePhoto slot="hero-3" current={third?.pathname} fallback={fallbacks[2] ?? null} className="h-full min-h-0" label="Cambiar foto de la portada">
              <Photo photo={third} alt={getDictionary(locale).hero.title} locale={locale} sizes="(min-width: 1024px) 19vw, 33vw" className="h-full" eager />
            </EditablePhoto>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
