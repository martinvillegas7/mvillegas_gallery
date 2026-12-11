"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Masonry from "@/components/masonry";
import { BUTTON_LIGHT } from "@/components/whatsapp-button";
import ScrollReveal from "@/components/scroll-reveal";
import type { GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";
import { useLocale } from "@/components/use-locale";
import { getDictionary } from "@/lib/i18n";
import type { TextProps } from "@/lib/site-content-types";
import { isGalleryCategory } from "@/lib/categories";
import { EditableText, EditGalleryButton, EditPhotoListButton } from "@/components/admin/edit-mode";

export type PortfolioTab = {
  key: string;
  label: string;
  href: string | null;
  photos: GalleryImage[];
};

// Lee ?portafolio=mascotas para abrir esa pestaña (p. ej. desde Servicios).
export function PortfolioTabsFromUrl({ tabs, title }: { tabs: PortfolioTab[]; title: TextProps }) {
  const requested = useSearchParams().get("portafolio");
  return <PortfolioTabs tabs={tabs} title={title} requested={requested} />;
}

export default function PortfolioTabs({
  tabs,
  title,
  requested = null,
}: {
  tabs: PortfolioTab[];
  title: TextProps;
  requested?: string | null;
}) {
  const locale = useLocale();
  const t = getDictionary(locale).portfolio;
  const [active, setActive] = useState(tabs[0]?.key ?? "");
  useEffect(() => {
    if (requested && tabs.some((tab) => tab.key === requested)) setActive(requested);
  }, [requested, tabs]);
  const current = tabs.find((tab) => tab.key === active) ?? tabs[0];
  if (!current) return null;

  return (
    <section id="portafolio" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <EditableText {...title} as="h2" italics className="font-serif text-4xl md:text-[56px] leading-none" />
            <div className="flex flex-wrap gap-2" role="tablist" aria-label={t.filter}>
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={tab.key === current.key}
                  onClick={() => setActive(tab.key)}
                  className={`px-4 py-2 rounded-full text-[13px] uppercase tracking-[0.12em] border transition-all cursor-pointer ${
                    tab.key === current.key
                      ? "bg-foreground text-background border-foreground shadow-[0_6px_16px_-8px_rgba(20,20,20,0.5)]"
                      : "border-border bg-white/50 text-foreground/75 hover:border-foreground/40 hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <div className="flex flex-wrap justify-end gap-2 -mt-4 mb-6 empty:hidden">
          <EditPhotoListButton
            key={current.key}
            listKey={`portfolio-${current.key}`}
            current={current.photos.map((photo) => photo.pathname)}
            label={`Elegir fotos de «${current.label}»`}
            defaultCategory={isGalleryCategory(current.key) ? current.key : current.key === "mascotas" ? "eventos" : undefined}
          />
          {isGalleryCategory(current.key) ? <EditGalleryButton category={current.key} /> : null}
        </div>

        <Masonry
          key={current.key}
          items={current.photos}
          getKey={(photo) => photo.src}
          getRatio={(photo) => (photo.width && photo.height ? photo.height / photo.width : undefined)}
          renderItem={(photo, index) => (
            <img
              src={optimizedSrc(photo.src, 1080)}
              srcSet={optimizedSrcSet(photo.src)}
              sizes="(min-width: 1024px) 33vw, 50vw"
              alt={photoAlt(photo, locale, t.photo(current.label, index + 1))}
              className="w-full h-auto block rounded-2xl"
              loading="lazy"
            />
          )}
        />

        {current.href && (
          <div className="flex justify-center mt-10">
            <Link
              href={current.href}
              className={BUTTON_LIGHT}
            >
              {t.seeAll(current.label)}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
