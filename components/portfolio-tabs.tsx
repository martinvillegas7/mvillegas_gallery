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
import { EditableText, EditGalleryButton, PhotoChooser, patchContent, useAdmin } from "@/components/admin/edit-mode";
import { ChevronLeft, ChevronRight, GripVertical, Pencil, Plus, RotateCcw, X } from "lucide-react";

export type PortfolioTab = {
  key: string;
  label: string;
  href: string | null;
  photos: GalleryImage[];
  // Fotos que salen si no hay una selección hecha a mano.
  automatic: GalleryImage[];
  // true si las fotos de esta pestaña se eligieron a mano en el modo edición.
  curated?: boolean;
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

  // Modo edición: las fotos se ordenan arrastrándolas aquí mismo, y cada una
  // tiene lápiz (cambiar) y X (quitar). Los cambios se ven al instante y se
  // guardan con el botón de abajo.
  const { editing } = useAdmin();
  const [drafts, setDrafts] = useState<Record<string, GalleryImage[]>>({});
  const [applied, setApplied] = useState<Record<string, GalleryImage[] | null>>({});
  const [savedNote, setSavedNote] = useState("");
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [chooser, setChooser] = useState<{ index: number | null } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  if (!current) return null;
  const committed = (tab: PortfolioTab): GalleryImage[] => {
    if (!(tab.key in applied)) return tab.photos;
    const value = applied[tab.key];
    return value === null ? tab.automatic : value;
  };
  const manual =
    current.key in applied ? applied[current.key] !== null : Boolean(current.curated);
  const photos = (editing ? drafts[current.key] : undefined) ?? committed(current);
  const dirtyKeys = Object.keys(drafts);
  const update = (next: GalleryImage[]) => setDrafts((all) => ({ ...all, [current.key]: next }));
  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= photos.length) return;
    const next = [...photos];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    update(next);
  };
  const save = async (lists: Record<string, string[] | null>) => {
    setSaving(true);
    setSaveError("");
    setSavedNote("");
    const failed = await patchContent({ lists });
    if (failed) {
      setSaveError(failed);
      setSaving(false);
      return false;
    }
    setSaving(false);
    return true;
  };
  const note = (text: string) => {
    setSavedNote(text);
    window.setTimeout(() => setSavedNote(""), 2500);
  };
  const saveAll = () => {
    const snapshot = drafts;
    void save(
      Object.fromEntries(
        Object.entries(snapshot).map(([key, list]) => [`portfolio-${key}`, list.map((photo) => photo.pathname)]),
      ),
    ).then((ok) => {
      if (!ok) return;
      setApplied((all) => ({ ...all, ...snapshot }));
      setDrafts({});
      note("Cambios guardados.");
    });
  };
  const restoreAutomatic = () => {
    const key = current.key;
    const previousApplied = applied[key];
    const hadApplied = key in applied;
    const previousDraft = drafts[key];
    setDrafts((all) => {
      const next = { ...all };
      delete next[key];
      return next;
    });
    setApplied((all) => ({ ...all, [key]: null }));
    void save({ [`portfolio-${key}`]: null }).then((ok) => {
      if (ok) {
        note("Se volvió a las fotos automáticas.");
        return;
      }
      setApplied((all) => {
        const next = { ...all };
        if (!hadApplied) delete next[key];
        else next[key] = previousApplied ?? null;
        return next;
      });
      if (previousDraft) setDrafts((all) => ({ ...all, [key]: previousDraft }));
    });
  };
  const defaultCategory = isGalleryCategory(current.key) ? current.key : current.key === "mascotas" ? "eventos" : undefined;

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

        {editing ? (
          <div className="flex flex-wrap items-center justify-end gap-2 -mt-4 mb-6 font-sans">
            <p className="text-sm text-muted-foreground mr-auto">
              Arrastra las fotos para cambiar el orden. ✏️ cambia una foto, ✕ la quita.
            </p>
            <button
              type="button"
              onClick={() => setChooser({ index: null })}
              className="inline-flex items-center gap-2 rounded-full bg-[#141414] text-white pl-3 pr-4 py-2 text-sm cursor-pointer"
            >
              <Plus size={15} /> Agregar foto
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={restoreAutomatic}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white/70 pl-3 pr-4 py-2 text-sm cursor-pointer"
              title="Quita tu selección y vuelve a mostrar las primeras fotos de la galería"
            >
              <RotateCcw size={14} /> Automáticas
            </button>
            {savedNote ? <p className="text-sm text-green-700 mr-auto">{savedNote}</p> : null}
            {saveError ? (
              <p className="text-sm text-red-600" role="alert">
                {saveError}
              </p>
            ) : null}
            {isGalleryCategory(current.key) ? <EditGalleryButton category={current.key} /> : null}
          </div>
        ) : null}

        <Masonry
          key={current.key}
          items={photos}
          getKey={(photo) => photo.pathname}
          getRatio={(photo) => (photo.width && photo.height ? photo.height / photo.width : undefined)}
          strictOrder={editing || manual}
          renderItem={(photo, index) => {
            const image = (
              <img
                src={optimizedSrc(photo.src, 1080)}
                srcSet={optimizedSrcSet(photo.src)}
                sizes="(min-width: 1024px) 33vw, 50vw"
                alt={photoAlt(photo, locale, t.photo(current.label, index + 1))}
                className="w-full h-auto block rounded-2xl"
                loading="lazy"
                draggable={false}
              />
            );
            if (!editing) return image;
            const control =
              "w-8 h-8 rounded-full bg-white/95 text-foreground flex items-center justify-center shadow cursor-pointer hover:scale-110 transition-transform";
            return (
              <div
                draggable
                onPointerDownCapture={(event) => {
                  const target = event.target;
                  const blocked =
                    target instanceof Element && Boolean(target.closest("[data-no-drag]"));
                  event.currentTarget.draggable = !blocked;
                }}
                onDragStart={(event) => {
                  if (!event.currentTarget.draggable) {
                    event.preventDefault();
                    return;
                  }
                  setDragIndex(index);
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                  // La "sombra" que se arrastra es la foto misma.
                  const img = event.currentTarget.querySelector("img");
                  if (img) event.dataTransfer.setDragImage(img, img.width / 2, img.height / 2);
                }}
                onDragOver={(event) => {
                  event.preventDefault();
                  if (overIndex !== index) setOverIndex(index);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragIndex !== null) move(dragIndex, index);
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                onDragEnd={() => {
                  setDragIndex(null);
                  setOverIndex(null);
                }}
                className={`relative flex flex-col rounded-2xl cursor-grab active:cursor-grabbing transition-opacity ${
                  dragIndex === index ? "opacity-40" : ""
                } ${overIndex === index && dragIndex !== null && dragIndex !== index ? "outline outline-4 outline-[#141414] outline-offset-2" : ""}`}
              >
                {image}
                <span className="absolute top-2 left-2 flex items-center gap-1 rounded-full bg-black/70 text-white text-xs pl-1 pr-2 py-1 pointer-events-none font-sans">
                  <GripVertical size={14} /> {index + 1}
                </span>
                <div className="absolute top-2 right-2 flex gap-1.5" data-no-drag>
                  <button type="button" onClick={() => setChooser({ index })} className={control} aria-label="Cambiar esta foto" title="Cambiar esta foto">
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => update(photos.filter((_, position) => position !== index))}
                    className={control}
                    aria-label="Quitar esta foto"
                    title="Quitar esta foto"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="absolute bottom-2 right-2 flex gap-1.5 lg:hidden" data-no-drag>
                  <button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} className={`${control} disabled:opacity-40`} aria-label="Mover antes">
                    <ChevronLeft size={16} />
                  </button>
                  <button type="button" onClick={() => move(index, index + 1)} disabled={index === photos.length - 1} className={`${control} disabled:opacity-40`} aria-label="Mover después">
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            );
          }}
        />

        {editing && chooser ? (
          <PhotoChooser
            title={chooser.index === null ? "Agregar foto" : "Cambiar foto"}
            current={photos.map((photo) => photo.pathname)}
            defaultCategory={defaultCategory}
            onClose={() => setChooser(null)}
            onPick={(picked) => {
              const without = photos.filter((photo) => photo.pathname !== picked.pathname);
              if (chooser.index === null) {
                update([...without, picked]);
              } else {
                const target = photos[chooser.index];
                const next = photos.map((photo) => (photo === target ? picked : photo));
                update(next.filter((photo) => photo === picked || photo.pathname !== picked.pathname));
              }
              setChooser(null);
            }}
          />
        ) : null}

        {editing && dirtyKeys.length > 0 ? (
          <div className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-[95] flex items-center gap-2 rounded-full bg-[#141414] text-white pl-5 pr-1.5 py-1.5 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.6)] font-sans text-sm">
            <span className="whitespace-nowrap">Cambios sin guardar en el portafolio</span>
            {saveError ? <span className="text-red-300">{saveError}</span> : null}
            <button type="button" onClick={() => setDrafts({})} disabled={saving} className="rounded-full px-3 py-2 hover:bg-white/10 cursor-pointer">
              Descartar
            </button>
            <button type="button" onClick={() => void saveAll()} disabled={saving} className="rounded-full bg-white text-[#141414] px-4 py-2 cursor-pointer">
              {saving ? "Guardando…" : "Guardar"}
            </button>
          </div>
        ) : null}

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
