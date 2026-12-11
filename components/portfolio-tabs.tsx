"use client";

import { useState } from "react";
import Link from "next/link";
import Masonry from "@/components/masonry";
import ScrollReveal from "@/components/scroll-reveal";
import type { GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";

export type PortfolioTab = {
  key: string;
  label: string;
  href: string | null;
  photos: GalleryImage[];
};

export default function PortfolioTabs({ tabs }: { tabs: PortfolioTab[] }) {
  const [active, setActive] = useState(tabs[0]?.key ?? "");
  const current = tabs.find((tab) => tab.key === active) ?? tabs[0];
  if (!current) return null;

  return (
    <section id="portafolio" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-10">
            <h2 className="font-serif text-4xl md:text-[56px] leading-none">
              Portafolio <em className="italic">editorial</em>
            </h2>
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar portafolio">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={tab.key === current.key}
                  onClick={() => setActive(tab.key)}
                  className={`px-4 py-2 text-[13px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                    tab.key === current.key
                      ? "bg-foreground text-background border-foreground"
                      : "border-border text-foreground/75 hover:border-foreground hover:text-foreground"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <Masonry
          key={current.key}
          items={current.photos}
          getKey={(photo) => photo.src}
          renderItem={(photo, index) => (
            <img
              src={optimizedSrc(photo.src, 1080)}
              srcSet={optimizedSrcSet(photo.src)}
              sizes="(min-width: 1024px) 33vw, 50vw"
              alt={photoAlt(photo.alt, `${current.label}, foto ${index + 1}`)}
              className="w-full h-auto block"
              loading="lazy"
            />
          )}
        />

        {current.href && (
          <div className="flex justify-center mt-10">
            <Link
              href={current.href}
              className="px-7 py-3.5 border border-foreground text-sm font-medium hover:bg-foreground hover:text-background transition-colors"
            >
              Ver toda la galería de {current.label.toLowerCase()}
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
