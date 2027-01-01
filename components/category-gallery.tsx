"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
import ScrollReveal from "@/components/scroll-reveal";
import Masonry from "@/components/masonry";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";
import { useLocale } from "@/components/use-locale";
import { getDictionary } from "@/lib/i18n";
import type { TextProps } from "@/lib/site-content-types";
import type { GalleryCategory } from "@/lib/categories";
import { EditableText, EditGalleryButton } from "@/components/admin/edit-mode";
import {
  photoHasTag,
  uniquePhotoTags,
  tagKey,
  type FocalPoint,
} from "@/lib/gallery-types";

interface Photo {
  id: number;
  src: string;
  alt: string;
  focalPoint?: FocalPoint;
  tags?: string[];
  width?: number;
  height?: number;
}

interface CategoryGalleryProps {
  category?: GalleryCategory;
  eyebrow?: TextProps;
  title: TextProps;
  description: TextProps;
  photos: Photo[];
  loading?: boolean;
}

const ALL = "__all__";

const CategoryGallery = ({
  category,
  eyebrow,
  title,
  description,
  photos,
  loading = false,
}: CategoryGalleryProps) => {
  const locale = useLocale();
  const t = getDictionary(locale).gallery;
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const availableTags = useMemo(
    () =>
      uniquePhotoTags(photos.map((photo) => ({ tags: photo.tags ?? [] }))).filter(
        (tag) => tagKey(tag) !== "todos"
      ),
    [photos]
  );

  const visiblePhotos = useMemo(() => {
    if (!activeTag) {
      return photos;
    }
    return photos.filter((photo) =>
      photoHasTag({ tags: photo.tags ?? [] }, activeTag)
    );
  }, [photos, activeTag]);

  const selectedPhoto =
    selectedIndex !== null ? visiblePhotos[selectedIndex] ?? null : null;

  const goToPrevious = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || visiblePhotos.length === 0) return current;
      return (current - 1 + visiblePhotos.length) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const goToNext = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null || visiblePhotos.length === 0) return current;
      return (current + 1) % visiblePhotos.length;
    });
  }, [visiblePhotos.length]);

  const closeLightbox = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  useEffect(() => {
    setSelectedIndex(null);
  }, [activeTag]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeLightbox();
      if (event.key === "ArrowLeft") goToPrevious();
      if (event.key === "ArrowRight") goToNext();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closeLightbox, goToPrevious, goToNext]);

  const filters = [ALL, ...availableTags];

  return (
    <section className="w-full pt-28 md:pt-36 pb-20 md:pb-32 px-4 sm:px-6 lg:px-14 min-h-screen">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="mb-10 md:mb-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div>
            {eyebrow ? (
              <EditableText {...eyebrow} as="p" className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-4" />
            ) : null}
            <EditableText
              {...title}
              as="h1"
              className={`font-serif font-normal leading-[1.05] mb-4 ${
                eyebrow ? "text-4xl md:text-[56px]" : "text-5xl md:text-[64px] leading-none"
              }`}
            />
            <EditableText {...description} as="p" multiline className="text-muted-foreground text-base md:text-lg max-w-xl text-balance" />
            {category ? <EditGalleryButton category={category} className="mt-5" /> : null}
            </div>
            {!loading && availableTags.length > 0 ? (
              <div
                className="flex flex-wrap gap-2"
                aria-label={t.filter}
              >
                {filters.map((label) => {
                  const value = label === ALL ? null : label;
                  const isActive = activeTag === value;
                  return (
                    <button
                      key={label}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() => setActiveTag(value)}
                      className={`px-4 py-1.5 rounded-full text-sm border transition-colors duration-300 cursor-pointer ${
                        isActive
                          ? "bg-foreground text-background border-foreground"
                          : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
                      }`}
                    >
                      {label === ALL ? t.all : t.tags[label] ?? label}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>
        </ScrollReveal>

        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">{t.loading}</p>
          </div>
        ) : photos.length > 0 ? (
          visiblePhotos.length > 0 ? (
            <Masonry
              items={visiblePhotos}
              getKey={(photo) => photo.src}
              getRatio={(photo) => (photo.width && photo.height ? photo.height / photo.width : undefined)}
              renderItem={(photo, index) => (
                <button
                  onClick={() => setSelectedIndex(index)}
                  className="block w-full group cursor-pointer"
                  aria-label={{ es: `Ver foto ${index + 1} en grande`, en: `View photo ${index + 1} larger`, fr: `Agrandir la photo ${index + 1}` }[locale]}
                >
                  <img
                    src={optimizedSrc(photo.src, 1080)}
                    srcSet={optimizedSrcSet(photo.src)}
                    sizes="(min-width: 1024px) 33vw, 50vw"
                    alt={photoAlt(photo, locale, getDictionary(locale).portfolio.photo(title.value, index + 1))}
                    className="w-full h-auto block rounded-2xl transition-opacity duration-500 group-hover:opacity-90"
                    loading={index < 3 ? "eager" : "lazy"}
                    fetchPriority={index === 0 ? "high" : undefined}
                    decoding={index === 0 ? "sync" : "async"}
                  />
                </button>
              )}
            />
          ) : (
            <div className="text-center py-20">
              <p className="text-muted-foreground text-lg">
                {t.emptyFilter}
              </p>
            </div>
          )
        ) : (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">
              {t.empty}
            </p>
          </div>
        )}
      </div>

      {selectedPhoto && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] bg-[#141311]/95 flex items-center justify-center"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={t.viewer}
        >
          <button
            onClick={closeLightbox}
            className="fixed top-6 right-6 md:top-8 md:right-8 text-white/80 hover:text-white transition-colors cursor-pointer z-[101]"
            aria-label={t.close}
          >
            <X size={32} strokeWidth={1.5} />
          </button>

          {visiblePhotos.length > 1 && (
            <>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  goToPrevious();
                }}
                className="fixed left-4 md:left-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors cursor-pointer z-[101] p-2"
                aria-label={t.prev}
              >
                <ChevronLeft size={48} strokeWidth={1} />
              </button>
              <button
                onClick={(event) => {
                  event.stopPropagation();
                  goToNext();
                }}
                className="fixed right-4 md:right-8 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors cursor-pointer z-[101] p-2"
                aria-label={t.next}
              >
                <ChevronRight size={48} strokeWidth={1} />
              </button>
            </>
          )}

          <div
            className="flex items-center justify-center w-full h-full px-16 md:px-24 py-16"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={optimizedSrc(selectedPhoto.src, 1920)}
              alt={photoAlt(selectedPhoto, locale, title.value)}
              className="max-h-[88vh] max-w-full object-contain select-none"
              draggable={false}
            />
          </div>
        </div>
      )}
    </section>
  );
};

export default CategoryGallery;
