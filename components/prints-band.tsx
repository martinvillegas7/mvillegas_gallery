import Link from "next/link";
import ScrollReveal from "@/components/scroll-reveal";
import Photo from "@/components/photo";
import { BUTTON_DARK } from "@/components/whatsapp-button";
import { getDictionary, path, type Locale } from "@/lib/i18n";
import type { GalleryImage } from "@/lib/gallery-types";
import type { TextProps } from "@/lib/site-content-types";
import { EditablePhoto, EditableText } from "@/components/admin/edit-mode";

// Franja de impresiones en el inicio.
type PrintsBandProps = {
  photos: (GalleryImage | null)[];
  fallbacks: (GalleryImage | null)[];
  locale: Locale;
  eyebrow: TextProps;
  title: TextProps;
  text: TextProps;
};

export default function PrintsBand({ photos, fallbacks, locale, eyebrow, title, text }: PrintsBandProps) {
  const t = getDictionary(locale);
  if (photos.every((photo) => !photo)) return null;
  const href = path(locale, "impresiones");

  return (
    <section id="impresiones" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto bg-[#141414] text-[#f3efe8] rounded-3xl p-6 sm:p-10 md:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-[4fr_7fr] gap-10 lg:gap-14 items-center">
        <ScrollReveal>
          <div>
            <EditableText {...eyebrow} as="p" className="text-xs uppercase tracking-[0.28em] text-[#b9b0a3] mb-5" />
            <EditableText {...title} as="h2" italics className="font-serif text-4xl md:text-[56px] leading-[1.02] mb-5" />
            <EditableText {...text} as="p" multiline className="text-[#cfc7bb] text-lg leading-relaxed max-w-sm mb-8" />
            <Link
              href={href}
              className={`${BUTTON_DARK} !bg-[#f3efe8] !text-[#141414]`}
            >
              {t.printsBand.cta} <span aria-hidden="true">→</span>
            </Link>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-3 gap-3 md:gap-4">
          {photos.slice(0, 3).map((photo, index) => (
            <ScrollReveal key={index} delay={index * 80}>
              <EditablePhoto slot={`prints-${index + 1}`} current={photo?.pathname} fallback={fallbacks[index] ?? null} defaultCategory="naturaleza" className={index === 1 ? "lg:translate-y-6" : ""}>
              <Link href={href} tabIndex={-1} aria-hidden="true">
                <Photo
                  photo={photo}
                  alt={t.prints.photoAlt}
                  locale={locale}
                  sizes="(min-width: 1024px) 20vw, 33vw"
                  className="aspect-[3/4]"
                />
              </Link>
              </EditablePhoto>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
