"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ElementType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import { Check, Images, LogOut, NotebookPen, Pencil, RotateCcw, Settings, X } from "lucide-react";
import {
  adminFetch,
  checkAdminSession,
  enqueueAdminWrite,
  hasAdminUiCookie,
  logoutAdmin,
  readApiError,
} from "@/components/admin/session";
import PhotosTab from "@/components/admin/photos-tab";
import { GALLERY_CATEGORIES, GALLERY_CATEGORY_LABELS, type GalleryCategory } from "@/lib/categories";
import { focalPointStyle, parseGalleryImages, type GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc } from "@/lib/optimized-image";

// Modo edición: con la sesión de /admin abierta, la web normal muestra un
// lápiz en cada texto y foto que se puede cambiar.

const EDITING_KEY = "admin-editing";

type Notice = { tone: "pending" | "ok" | "error"; text: string };

type PhotoOverride =
  | { kind: "custom"; image: GalleryImage }
  | { kind: "original"; image: GalleryImage | null };

type AdminState = {
  isAdmin: boolean;
  editing: boolean;
  setEditing: (value: boolean) => void;
  logout: () => void;
  photoOverrides: Record<string, PhotoOverride | undefined>;
  rememberPhoto: (
    slot: string,
    image: GalleryImage | null,
    fallback: GalleryImage | null,
  ) => PhotoOverride | undefined;
  restorePhoto: (slot: string, previous: PhotoOverride | undefined) => void;
  reportNotice: (notice: Notice | null) => void;
};

const AdminContext = createContext<AdminState>({
  isAdmin: false,
  editing: false,
  setEditing: () => {},
  logout: () => {},
  photoOverrides: {},
  rememberPhoto: () => undefined,
  restorePhoto: () => {},
  reportNotice: () => {},
});

export function useAdmin() {
  return useContext(AdminContext);
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [editing, setEditingState] = useState(true);
  const [photoOverrides, setPhotoOverrides] = useState<Record<string, PhotoOverride | undefined>>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const overridesRef = useRef(photoOverrides);
  const noticeTimer = useRef(0);
  overridesRef.current = photoOverrides;

  useEffect(() => {
    // Solo se consulta la sesión si el navegador tiene la marca de admin.
    if (!hasAdminUiCookie()) return;
    setEditingState(sessionStorage.getItem(EDITING_KEY) !== "0");
    void checkAdminSession().then(setIsAdmin);
  }, []);

  // Con sesión de admin, la dirección lleva "?admin" y la pestaña del
  // navegador dice "Admin", para saber siempre que estás en modo admin.
  const pathname = usePathname();
  useEffect(() => {
    if (!isAdmin) return;
    const mark = () => {
      const url = new URL(window.location.href);
      if (!url.searchParams.has("admin")) {
        url.searchParams.set("admin", "");
        window.history.replaceState(window.history.state, "", url.toString().replace("admin=", "admin"));
      }
      if (!document.title.startsWith("✏️ Admin")) document.title = `✏️ Admin · ${document.title}`;
    };
    mark();
    // El menú usa enlaces a secciones (#servicios…) que cambian la dirección
    // sin cambiar de página: se vuelve a poner la marca después de cada clic.
    const later = () => {
      window.setTimeout(mark, 60);
      window.setTimeout(mark, 500);
    };
    const timer = window.setInterval(mark, 1500);
    document.addEventListener("click", later, true);
    window.addEventListener("hashchange", later);
    window.addEventListener("popstate", later);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("click", later, true);
      window.removeEventListener("hashchange", later);
      window.removeEventListener("popstate", later);
    };
  }, [isAdmin, pathname]);

  const setEditing = useCallback((value: boolean) => {
    sessionStorage.setItem(EDITING_KEY, value ? "1" : "0");
    setEditingState(value);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(EDITING_KEY);
    setIsAdmin(false);
    const url = new URL(window.location.href);
    url.searchParams.delete("admin");
    void logoutAdmin().then(() => window.location.replace(url.toString()));
  }, []);

  const rememberPhoto = useCallback((slot: string, image: GalleryImage | null, fallback: GalleryImage | null) => {
    const previous = overridesRef.current[slot];
    const nextOverride: PhotoOverride = image
      ? { kind: "custom", image }
      : { kind: "original", image: fallback };
    const next = { ...overridesRef.current, [slot]: nextOverride };
    overridesRef.current = next;
    setPhotoOverrides(next);
    return previous;
  }, []);

  const restorePhoto = useCallback((slot: string, previous: PhotoOverride | undefined) => {
    const next = { ...overridesRef.current };
    if (previous) next[slot] = previous;
    else delete next[slot];
    overridesRef.current = next;
    setPhotoOverrides(next);
  }, []);

  const reportNotice = useCallback((next: Notice | null) => {
    window.clearTimeout(noticeTimer.current);
    setNotice(next);
    if (!next) return;
    noticeTimer.current = window.setTimeout(() => setNotice(null), next.tone === "error" ? 7000 : 2600);
  }, []);

  return (
    <AdminContext.Provider
      value={{
        isAdmin,
        editing: isAdmin && editing,
        setEditing,
        logout,
        photoOverrides,
        rememberPhoto,
        restorePhoto,
        reportNotice,
      }}
    >
      {children}
      {notice ? (
        <div
          role={notice.tone === "error" ? "alert" : "status"}
          className={`fixed bottom-24 left-1/2 z-[120] w-[min(28rem,calc(100%-2rem))] -translate-x-1/2 rounded-2xl px-4 py-3 text-center text-sm shadow-2xl ${
            notice.tone === "error" ? "bg-[#3d1515] text-white" : "bg-[#141414] text-white"
          }`}
        >
          {notice.text}
        </div>
      ) : null}
      {isAdmin ? <AdminBar /> : null}
    </AdminContext.Provider>
  );
}

export async function patchContent(patch: Record<string, unknown>): Promise<string | null> {
  return enqueueAdminWrite(async () => {
    try {
      const response = await adminFetch("/api/site-content", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!response.ok) return readApiError(response, "No se pudo guardar");
      return null;
    } catch {
      return "Error de red. Revisa tu conexión e inténtalo otra vez.";
    }
  });
}

export function reloadSoon() {
  // Un momento para que la web se regenere con el cambio.
  window.setTimeout(() => window.location.reload(), 600);
}

// ---------- Piezas visuales ----------

function PencilButton({ onClick, label, className = "" }: { onClick: () => void; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClick();
      }}
      aria-label={label}
      title={label}
      className={`inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#141414] text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] ring-2 ring-white hover:scale-110 transition-transform cursor-pointer align-middle font-sans not-italic ${className}`}
    >
      <Pencil size={14} strokeWidth={2} />
    </button>
  );
}

function Modal({ title, onClose, children, wide = false }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-end sm:items-center justify-center p-0 sm:p-6 font-sans not-italic text-left normal-case tracking-normal" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
        className={`bg-background text-foreground w-full ${wide ? "sm:max-w-6xl h-[92dvh]" : "sm:max-w-xl max-h-[92dvh]"} rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden`}
      >
        <div className="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-border">
          <p className="font-serif text-xl">{title}</p>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="p-2 -mr-2 rounded-full hover:bg-foreground/5 cursor-pointer">
            <X size={20} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 sm:px-6 py-5 flex-1">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

const BTN_DARK = "inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] text-white px-5 py-2.5 text-sm cursor-pointer disabled:opacity-50";
const BTN_LIGHT = "inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm cursor-pointer hover:border-foreground/40 disabled:opacity-50";

// "*palabra*" se muestra en cursiva.
export function withItalics(text: string) {
  return text.split(/(\*[^*]+\*)/).map((part, index) =>
    part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
      <em key={index} className="italic">{part.slice(1, -1)}</em>
    ) : (
      part
    ),
  );
}

// ---------- Textos ----------

type EditableTextProps = {
  // Identificador del texto, p. ej. "hero.title".
  id: string;
  locale: string;
  value: string;
  original: string;
  as?: ElementType;
  className?: string;
  italics?: boolean;
  multiline?: boolean;
  // Texto opcional: si está vacío no se muestra (salvo en modo edición).
  optional?: boolean;
  label?: string;
};

export function EditableText({
  id,
  locale,
  value,
  original,
  as: Tag = "span",
  className,
  italics = false,
  multiline = false,
  optional = false,
  label = "Editar texto",
}: EditableTextProps) {
  const { editing } = useAdmin();
  const [open, setOpen] = useState(false);
  const empty = !value.trim();

  if (empty && !(optional && editing)) return optional ? null : <Tag className={className} />;

  return (
    <>
      <Tag className={className}>
        {empty ? <span className="opacity-40 italic">(vacío)</span> : italics ? withItalics(value) : value}
        {editing ? <PencilButton onClick={() => setOpen(true)} label={label} className="ml-2 -mt-1" /> : null}
      </Tag>
      {open ? (
        <TextEditor
          storageKey={`${locale}:${id}`}
          locale={locale}
          value={value}
          original={original}
          italics={italics}
          multiline={multiline}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

// Varios párrafos (p. ej. "Sobre mí").
export function EditableParagraphs({
  id,
  locale,
  value,
  original,
  className,
  lastClassName,
}: {
  id: string;
  locale: string;
  value: string;
  original: string;
  className: string;
  lastClassName?: string;
}) {
  const { editing } = useAdmin();
  const [open, setOpen] = useState(false);
  const paragraphs = value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index} className={index < paragraphs.length - 1 ? className : `${className} ${lastClassName ?? ""}`}>
          {paragraph}
          {editing && index === paragraphs.length - 1 ? (
            <PencilButton onClick={() => setOpen(true)} label="Editar texto" className="ml-2 -mt-1" />
          ) : null}
        </p>
      ))}
      {open ? (
        <TextEditor
          storageKey={`${locale}:${id}`}
          locale={locale}
          value={value}
          original={original}
          multiline
          paragraphs
          onClose={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

const LANGUAGE_LABEL: Record<string, string> = { es: "español", en: "inglés", fr: "francés" };

function TextEditor({
  storageKey,
  locale,
  value,
  original,
  italics = false,
  multiline = false,
  paragraphs = false,
  onClose,
}: {
  storageKey: string;
  locale: string;
  value: string;
  original: string;
  italics?: boolean;
  multiline?: boolean;
  paragraphs?: boolean;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const save = async (next: string | null) => {
    setSaving(true);
    setError("");
    const failed = await patchContent({ texts: { [storageKey]: next === original ? null : next } });
    if (failed) {
      setError(failed);
      setSaving(false);
      return;
    }
    reloadSoon();
  };

  const long = multiline || draft.length > 70;

  return (
    <Modal title="Editar texto" onClose={onClose}>
      <p className="text-sm text-muted-foreground mb-3">
        Texto en {LANGUAGE_LABEL[locale] ?? locale}.
        {italics ? " Escribe *así* una palabra para ponerla en cursiva." : ""}
        {paragraphs ? " Deja una línea en blanco entre párrafos." : ""}
      </p>
      {long ? (
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          rows={paragraphs ? 12 : 4}
          autoFocus
          className="w-full rounded-2xl border border-border bg-white px-4 py-3 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-foreground/20"
        />
      ) : (
        <input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          autoFocus
          className="w-full rounded-full border border-border bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-foreground/20"
        />
      )}
      {error ? <p className="text-sm text-red-600 mt-3" role="alert">{error}</p> : null}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-5">
        {value !== original ? (
          <button type="button" disabled={saving} onClick={() => void save(null)} className={BTN_LIGHT}>
            <RotateCcw size={14} /> Volver al original
          </button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={BTN_LIGHT}>Cancelar</button>
          <button type="button" disabled={saving || draft === value} onClick={() => void save(draft)} className={BTN_DARK}>
            <Check size={15} /> {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ---------- Fotos ----------

function photoOverlay(
  override: PhotoOverride | undefined,
  serverPath: string | null,
): GalleryImage | "empty" | null {
  if (!override) return null;
  if (override.kind === "custom") {
    return serverPath === override.image.pathname ? null : override.image;
  }
  const fallbackPath = override.image?.pathname ?? null;
  if (serverPath === fallbackPath) return null;
  return override.image ?? "empty";
}

function OptimisticPhoto({ image }: { image: GalleryImage }) {
  const thumb = optimizedSrc(image.src, 640);
  const full = optimizedSrc(image.src, 1080);
  const [src, setSrc] = useState(thumb);

  useEffect(() => {
    setSrc(thumb);
    if (thumb === full) return;
    const pre = new Image();
    pre.src = full;
    const show = () => setSrc(full);
    if (pre.complete) show();
    else pre.addEventListener("load", show);
    return () => pre.removeEventListener("load", show);
  }, [thumb, full]);

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full rounded-2xl object-cover"
      style={focalPointStyle(image.focalPoint)}
    />
  );
}

export function EditablePhoto({
  slot,
  current,
  fallback = null,
  defaultCategory,
  className = "",
  label = "Cambiar foto",
  children,
}: {
  slot: string;
  current?: string | null;
  fallback?: GalleryImage | null;
  defaultCategory?: GalleryCategory;
  className?: string;
  label?: string;
  children: ReactNode;
}) {
  const { editing, photoOverrides } = useAdmin();
  const [open, setOpen] = useState(false);
  const overlay = photoOverlay(photoOverrides[slot], current ?? null);
  const shown =
    overlay === "empty" ? null : overlay?.pathname ?? current ?? null;
  return (
    <div className={`relative ${className}`}>
      {children}
      {overlay === "empty" ? (
        <div className="pointer-events-none absolute inset-0 z-[1] rounded-2xl bg-muted" aria-hidden="true" />
      ) : overlay ? (
        <OptimisticPhoto key={overlay.pathname} image={overlay} />
      ) : null}
      {editing ? <PencilButton onClick={() => setOpen(true)} label={label} className="absolute top-3 right-3 z-10" /> : null}
      {open ? (
        <PhotoPicker
          slot={slot}
          current={shown}
          fallback={fallback}
          defaultCategory={defaultCategory}
          onClose={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}

function categoryOf(pathname: string | null): GalleryCategory | null {
  const match = pathname?.split("/")[0];
  return GALLERY_CATEGORIES.find((category) => category === match) ?? null;
}

function PhotoPicker({
  slot,
  current,
  fallback,
  defaultCategory,
  onClose,
}: {
  slot: string;
  current: string | null;
  fallback: GalleryImage | null;
  defaultCategory?: GalleryCategory;
  onClose: () => void;
}) {
  const { rememberPhoto, restorePhoto, reportNotice } = useAdmin();

  useEffect(() => {
    if (!fallback?.src) return;
    const thumb = new Image();
    thumb.src = optimizedSrc(fallback.src, 640);
    const full = new Image();
    full.src = optimizedSrc(fallback.src, 1080);
  }, [fallback]);

  const choose = (image: GalleryImage | null) => {
    const previous = rememberPhoto(slot, image, fallback);
    onClose();
    reportNotice({ tone: "pending", text: "Guardando la foto…" });
    void patchContent({ photos: { [slot]: image ? image.pathname : null } }).then((failed) => {
      if (failed) {
        restorePhoto(slot, previous);
        reportNotice({
          tone: "error",
          text: `No se pudo guardar la foto. Se dejó como estaba. ${failed}`,
        });
        return;
      }
      reportNotice({
        tone: "ok",
        text: image ? "Foto actualizada." : "Se volvió a la foto original.",
      });
    });
  };

  return (
    <PhotoChooser
      current={current ? [current] : []}
      defaultCategory={defaultCategory}
      onPick={(image) => choose(image)}
      onClose={onClose}
      action={
        <button type="button" onClick={() => choose(null)} className={BTN_LIGHT}>
          <RotateCcw size={14} /> Volver a la original
        </button>
      }
    />
  );
}

// Ventana para elegir una foto de cualquier galería.
export function PhotoChooser({
  current = [],
  defaultCategory,
  onPick,
  onClose,
  busy = false,
  error = "",
  action,
  title = "Elegir foto",
}: {
  current?: string[];
  defaultCategory?: GalleryCategory;
  onPick: (image: GalleryImage) => void;
  onClose: () => void;
  busy?: boolean;
  error?: string;
  action?: ReactNode;
  title?: string;
}) {
  const [category, setCategory] = useState<GalleryCategory>(categoryOf(current[0] ?? null) ?? defaultCategory ?? "naturaleza");
  const [images, setImages] = useState<GalleryImage[] | null>(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setImages(null);
    fetch(`/api/images?category=${category}`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data: unknown) => {
        if (!cancelled) setImages(parseGalleryImages(data));
      })
      .catch(() => {
        if (!cancelled) setLoadError("No se pudieron cargar las fotos.");
      });
    return () => {
      cancelled = true;
    };
  }, [category]);

  return (
    <Modal title={title} onClose={onClose} wide>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`px-4 py-1.5 rounded-full text-sm border cursor-pointer ${
                category === item ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {GALLERY_CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>
        {action}
      </div>
      {error || loadError ? <p className="text-sm text-red-600 mb-3" role="alert">{error || loadError}</p> : null}
      {busy ? <p className="text-sm text-muted-foreground mb-3">Guardando…</p> : null}
      {images === null ? (
        <p className="text-sm text-muted-foreground">Cargando fotos…</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
          {images.map((image) => {
            const selected = current.includes(image.pathname);
            return (
              <button
                key={image.pathname}
                type="button"
                disabled={busy}
                onClick={() => onPick(image)}
                className={`relative aspect-[4/5] overflow-hidden rounded-xl cursor-pointer bg-muted ${
                  selected ? "ring-4 ring-foreground" : "hover:opacity-85"
                }`}
              >
                <img src={optimizedSrc(image.src, 640)} alt={image.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                {selected ? (
                  <span className="absolute top-2 right-2 w-7 h-7 rounded-full bg-foreground text-background flex items-center justify-center">
                    <Check size={15} />
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </Modal>
  );
}

// ---------- Galerías ----------

export function EditGalleryButton({ category, className = "" }: { category: GalleryCategory; className?: string }) {
  const { editing } = useAdmin();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (!editing) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`inline-flex items-center gap-2 rounded-full bg-[#141414] text-white pl-3 pr-4 py-2 text-sm shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] cursor-pointer font-sans not-italic normal-case tracking-normal ${className}`}
      >
        <Pencil size={14} /> Editar fotos de {GALLERY_CATEGORY_LABELS[category]}
      </button>
      {open ? (
        <Modal
          title={`Fotos de ${GALLERY_CATEGORY_LABELS[category]}`}
          onClose={() => {
            setOpen(false);
            router.refresh();
          }}
          wide
        >
          <PhotosTab fixedCategory={category} />
        </Modal>
      ) : null}
    </>
  );
}

// ---------- Barra del modo edición ----------

function AdminBar() {
  const { editing, setEditing, logout } = useAdmin();
  const router = useRouter();
  const [panel, setPanel] = useState<"settings" | "photos" | null>(null);

  return (
    <>
      <div className="fixed left-3 sm:left-5 bottom-3 sm:bottom-5 z-[90] flex items-center gap-1 rounded-full bg-[#141414] text-white p-1.5 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.6)] font-sans text-sm">
        <span className="hidden sm:inline pl-3 pr-1 text-[11px] uppercase tracking-[0.18em] text-white/60">Admin</span>
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="flex items-center gap-2 rounded-full pl-2 pr-3 py-1.5 hover:bg-white/10 cursor-pointer"
          aria-pressed={editing}
        >
          <span className={`relative w-8 h-[18px] rounded-full transition-colors ${editing ? "bg-[#7cc08a]" : "bg-white/30"}`}>
            <span className={`absolute top-[2px] w-[14px] h-[14px] rounded-full bg-white transition-all ${editing ? "left-[16px]" : "left-[2px]"}`} />
          </span>
          {editing ? "Editando" : "Vista normal"}
        </button>
        <button type="button" onClick={() => setPanel("photos")} className="p-2 rounded-full hover:bg-white/10 cursor-pointer" title="Subir u ordenar fotos" aria-label="Subir u ordenar fotos">
          <Images size={17} />
        </button>
        <button type="button" onClick={() => setPanel("settings")} className="p-2 rounded-full hover:bg-white/10 cursor-pointer" title="Contacto y redes" aria-label="Contacto y redes">
          <Settings size={17} />
        </button>
        <a href="/admin?tab=blog" className="p-2 rounded-full hover:bg-white/10 cursor-pointer" title="Blog" aria-label="Blog">
          <NotebookPen size={17} />
        </a>
        <button
          type="button"
          onClick={logout}
          className="p-2 rounded-full hover:bg-white/10 cursor-pointer"
          title="Cerrar sesión"
          aria-label="Cerrar sesión"
        >
          <LogOut size={17} />
        </button>
      </div>
      {panel === "photos" ? (
        <Modal
          title="Fotos de las galerías"
          onClose={() => {
            setPanel(null);
            router.refresh();
          }}
          wide
        >
          <PhotosTab />
        </Modal>
      ) : null}
      {panel === "settings" ? <SettingsModal onClose={() => setPanel(null)} /> : null}
    </>
  );
}

function SettingsModal({ onClose }: { onClose: () => void }) {
  const [instagram, setInstagram] = useState("");
  const [email, setEmail] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then((response) => response.json())
      .then((data: { contact?: { instagram?: string; email?: string } }) => {
        setInstagram(data.contact?.instagram ?? "");
        setEmail(data.contact?.email ?? "");
        setLoaded(true);
      })
      .catch(() => setError("No se pudo cargar."));
  }, []);

  const save = async () => {
    setSaving(true);
    const failed = await patchContent({ contact: { instagram, email } });
    if (failed) {
      setError(failed);
      setSaving(false);
      return;
    }
    reloadSoon();
  };

  const field = "w-full rounded-full border border-border bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-foreground/20";
  return (
    <Modal title="Contacto y redes" onClose={onClose}>
      <label className="block text-sm text-muted-foreground mb-2">Usuario de Instagram</label>
      <input value={instagram} onChange={(e) => setInstagram(e.target.value)} disabled={!loaded} className={`${field} mb-4`} placeholder="martinvillegas_ph" />
      <label className="block text-sm text-muted-foreground mb-2">Correo que aparece en el pie de página</label>
      <input value={email} onChange={(e) => setEmail(e.target.value)} disabled={!loaded} className={field} placeholder="tu@correo.com" />
      {error ? <p className="text-sm text-red-600 mt-3" role="alert">{error}</p> : null}
      <div className="flex justify-end gap-2 mt-6">
        <button type="button" onClick={onClose} className={BTN_LIGHT}>Cancelar</button>
        <button type="button" disabled={!loaded || saving} onClick={() => void save()} className={BTN_DARK}>
          <Check size={15} /> {saving ? "Guardando…" : "Guardar"}
        </button>
      </div>
    </Modal>
  );
}

// ---------- Listas de fotos (pestañas del portafolio) ----------

export function EditPhotoListButton({
  listKey,
  current,
  label,
  defaultCategory,
}: {
  listKey: string;
  current: string[];
  label: string;
  defaultCategory?: GalleryCategory;
}) {
  const { editing } = useAdmin();
  const [open, setOpen] = useState(false);
  if (!editing) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full bg-[#141414] text-white pl-3 pr-4 py-2 text-sm shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)] cursor-pointer font-sans not-italic normal-case tracking-normal"
      >
        <Pencil size={14} /> {label}
      </button>
      {open ? (
        <PhotoListEditor listKey={listKey} current={current} defaultCategory={defaultCategory} onClose={() => setOpen(false)} />
      ) : null}
    </>
  );
}

function PhotoListEditor({
  listKey,
  current,
  defaultCategory,
  onClose,
}: {
  listKey: string;
  current: string[];
  defaultCategory?: GalleryCategory;
  onClose: () => void;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(current);
  const [category, setCategory] = useState<GalleryCategory>(defaultCategory ?? categoryOf(current[0] ?? null) ?? "eventos");
  const [byCategory, setByCategory] = useState<Partial<Record<GalleryCategory, GalleryImage[]>>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Se cargan todas las galerías para poder mostrar las miniaturas elegidas.
  useEffect(() => {
    let cancelled = false;
    for (const item of GALLERY_CATEGORIES) {
      fetch(`/api/images?category=${item}`, { cache: "no-store" })
        .then((response) => response.json())
        .then((data: unknown) => {
          if (!cancelled) setByCategory((prev) => ({ ...prev, [item]: parseGalleryImages(data) }));
        })
        .catch(() => {
          if (!cancelled) setError("No se pudieron cargar algunas fotos.");
        });
    }
    return () => {
      cancelled = true;
    };
  }, []);

  const all = Object.values(byCategory).flat() as GalleryImage[];
  const find = (pathname: string) => all.find((image) => image.pathname === pathname);
  const toggle = (pathname: string) =>
    setSelected((list) => (list.includes(pathname) ? list.filter((item) => item !== pathname) : [...list, pathname]));
  const move = (index: number, direction: -1 | 1) =>
    setSelected((list) => {
      const target = index + direction;
      if (target < 0 || target >= list.length) return list;
      const next = [...list];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const save = async (list: string[] | null) => {
    setSaving(true);
    setError("");
    const failed = await patchContent({ lists: { [listKey]: list } });
    if (failed) {
      setError(failed);
      setSaving(false);
      return;
    }
    onClose();
    router.refresh();
  };

  const images = byCategory[category];

  return (
    <Modal title="Elegir fotos" onClose={onClose} wide>
      <p className="text-sm text-muted-foreground mb-3">
        Elegidas ({selected.length}) en el orden en que salen. Toca una foto de abajo para agregarla o quitarla.
      </p>
      <div className="flex flex-wrap gap-2 mb-6 min-h-24">
        {selected.length === 0 ? <p className="text-sm text-muted-foreground">Ninguna todavía.</p> : null}
        {selected.map((pathname, index) => {
          const image = find(pathname);
          return (
            <div key={pathname} className="relative w-20 sm:w-24">
              <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-muted">
                {image ? <img src={optimizedSrc(image.src, 640)} alt="" className="absolute inset-0 w-full h-full object-cover" /> : null}
                <span className="absolute top-1 left-1 text-[11px] bg-black/70 text-white rounded-full px-1.5">{index + 1}</span>
                <button
                  type="button"
                  onClick={() => toggle(pathname)}
                  aria-label="Quitar"
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-white/90 text-foreground flex items-center justify-center cursor-pointer"
                >
                  <X size={12} />
                </button>
              </div>
              <div className="flex justify-between mt-1">
                <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="px-2 text-sm disabled:opacity-30 cursor-pointer" aria-label="Mover antes">←</button>
                <button type="button" onClick={() => move(index, 1)} disabled={index === selected.length - 1} className="px-2 text-sm disabled:opacity-30 cursor-pointer" aria-label="Mover después">→</button>
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 mb-4">
        {GALLERY_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            className={`px-4 py-1.5 rounded-full text-sm border cursor-pointer ${
              category === item ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:text-foreground"
            }`}
          >
            {GALLERY_CATEGORY_LABELS[item]}
          </button>
        ))}
      </div>
      {!images ? (
        <p className="text-sm text-muted-foreground">Cargando fotos…</p>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 mb-6">
          {images.map((image) => {
            const position = selected.indexOf(image.pathname);
            return (
              <button
                key={image.pathname}
                type="button"
                onClick={() => toggle(image.pathname)}
                className={`relative aspect-[4/5] overflow-hidden rounded-xl cursor-pointer bg-muted ${position >= 0 ? "ring-4 ring-foreground" : "hover:opacity-85"}`}
              >
                <img src={optimizedSrc(image.src, 640)} alt={image.alt} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                {position >= 0 ? (
                  <span className="absolute top-2 right-2 min-w-7 h-7 px-1 rounded-full bg-foreground text-background text-sm flex items-center justify-center">
                    {position + 1}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
      {error ? <p className="text-sm text-red-600 mb-3" role="alert">{error}</p> : null}
      <div className="sticky bottom-0 bg-background pt-3 flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={saving} onClick={() => void save(null)} className={BTN_LIGHT}>
          <RotateCcw size={14} /> Volver a las automáticas
        </button>
        <div className="flex gap-2">
          <button type="button" onClick={onClose} className={BTN_LIGHT}>Cancelar</button>
          <button type="button" disabled={saving || selected.length === 0} onClick={() => void save(selected)} className={BTN_DARK}>
            <Check size={15} /> {saving ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
