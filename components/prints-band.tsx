import Link from "next/link";
import ScrollReveal from "@/components/scroll-reveal";
import Photo from "@/components/photo";
import { BUTTON_DARK } from "@/components/whatsapp-button";
import { getDictionary, path, type Locale } from "@/lib/i18n";
import type { GalleryImage } from "@/lib/gallery-types";

// Franja de impresiones en el inicio.
export default function PrintsBand({ photos, locale }: { photos: GalleryImage[]; locale: Locale }) {
  const t = getDictionary(locale);
  if (photos.length === 0) return null;
  const href = path(locale, "impresiones");

  return (
    <section id="impresiones" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto bg-[#141414] text-[#f3efe8] rounded-3xl p-6 sm:p-10 md:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-[4fr_7fr] gap-10 lg:gap-14 items-center">
        <ScrollReveal>
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#b9b0a3] mb-5">{t.printsBand.eyebrow}</p>
            <h2 className="font-serif text-4xl md:text-[56px] leading-[1.02] mb-5">
              {t.printsBand.titleStart} <em className="italic">{t.printsBand.titleEm}</em>
            </h2>
            <p className="text-[#cfc7bb] text-lg leading-relaxed max-w-sm mb-8">{t.printsBand.text}</p>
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
            <ScrollReveal key={photo.src} delay={index * 80}>
              <Link href={href} tabIndex={-1} aria-hidden="true">
                <Photo
                  photo={photo}
                  alt={t.prints.photoAlt}
                  locale={locale}
                  sizes="(min-width: 1024px) 20vw, 33vw"
                  className={`aspect-[3/4] ${index === 1 ? "lg:translate-y-6" : ""}`}
                />
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
