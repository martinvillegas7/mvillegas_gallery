"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import imageCompression from "browser-image-compression";
import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Tags,
  Trash2,
  Upload,
} from "lucide-react";
import {
  GALLERY_CATEGORIES,
  GALLERY_CATEGORY_LABELS,
  type GalleryCategory,
} from "@/lib/categories";
import {
  focalPointStyle,
  parseImagesPayload,
  uniquePhotoTags,
  type GalleryImage,
} from "@/lib/gallery-types";
import FocalPointEditor from "@/components/admin/focal-point-editor";
import TagsEditor from "@/components/admin/tags-editor";
import { sha256Blob } from "@/lib/file-hash";
import { parseKnownHashes } from "@/lib/gallery-hashes";
import { adminFetch, enqueueAdminWrite, readApiError } from "@/components/admin/session";
import { MAX_UPLOAD_BYTES } from "@/lib/image-paths";

const ACCEPTED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (
    from === to ||
    from < 0 ||
    to < 0 ||
    from >= list.length ||
    to >= list.length
  ) {
    return list;
  }

  const next = [...list];
  const [item] = next.splice(from, 1);
  if (!item) {
    return list;
  }
  next.splice(to, 0, item);
  return next;
}

function slotIndexFromPoint(
  slots: DOMRect[],
  x: number,
  y: number
): number | null {
  for (let index = 0; index < slots.length; index += 1) {
    const rect = slots[index];
    if (!rect) {
      continue;
    }
    if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
      return index;
    }
  }
  return null;
}

function errorText(data: unknown, fallback: string): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "error" in data &&
    typeof data.error === "string" &&
    data.error.trim()
  ) {
    return data.error;
  }
  return fallback;
}

async function compressPhoto(file: File): Promise<File> {
  const options = {
    maxSizeMB: 0.5,
    maxWidthOrHeight: 2000,
    fileType: "image/jpeg" as const,
    initialQuality: 0.8,
  };
  try {
    return await imageCompression(file, { ...options, useWebWorker: true });
  } catch {
    return imageCompression(file, { ...options, useWebWorker: false });
  }
}

type UploadStatus = {
  id: string;
  name: string;
  state:
    | "checking"
    | "compressing"
    | "uploading"
    | "done"
    | "duplicate"
    | "error";
  message?: string;
};

export default function PhotosTab({ fixedCategory }: { fixedCategory?: GalleryCategory } = {}) {
  const [category, setCategory] = useState<GalleryCategory>(fixedCategory ?? "naturaleza");
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [saveMessage, setSaveMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statuses, setStatuses] = useState<UploadStatus[]>([]);
  const [summary, setSummary] = useState("");
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deletingUrl, setDeletingUrl] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [focalImage, setFocalImage] = useState<GalleryImage | null>(null);
  const [tagsImage, setTagsImage] = useState<GalleryImage | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const imagesRef = useRef<GalleryImage[]>([]);
  const gridRef = useRef<HTMLDivElement>(null);
  const dragFromRef = useRef<number | null>(null);
  const hoverIndexRef = useRef<number | null>(null);
  const slotRectsRef = useRef<DOMRect[]>([]);
  const layoutVersionRef = useRef(0);
  const categoryRef = useRef(category);
  const loadSeq = useRef(0);
  const suppressDragRef = useRef(false);

  imagesRef.current = images;
  categoryRef.current = category;

  const applyPayload = (selected: GalleryCategory, imagesNext: GalleryImage[], updatedAt: number) => {
    if (categoryRef.current !== selected) return;
    imagesRef.current = imagesNext;
    layoutVersionRef.current = updatedAt;
    setImages(imagesNext);
  };

  const loadImages = useCallback(async (selected: GalleryCategory) => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    setLoading(true);
    setLoadError("");
    setSummary("");
    setDeleteMessage("");

    try {
      const response = await fetch(`/api/images?category=${selected}`, {
        cache: "no-store",
      });
      if (seq !== loadSeq.current) return;
      if (!response.ok) {
        setLoadError(
          await readApiError(response, "No se pudieron cargar las fotos")
        );
        setImages([]);
        return;
      }

      const payload = parseImagesPayload(await response.json());
      if (seq !== loadSeq.current) return;
      applyPayload(selected, payload.images, payload.updatedAt);
    } catch {
      if (seq !== loadSeq.current) return;
      setLoadError("Error de red al cargar las fotos de esta categoría.");
      setImages([]);
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadImages(category);
  }, [category, loadImages]);

  const persistLayout = async (nextImages: GalleryImage[]) => {
    setSaving(true);
    setActionError("");
    setSaveMessage("");

    try {
      const response = await enqueueAdminWrite(() => adminFetch("/api/images/layout", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          updatedAt: layoutVersionRef.current,
          order: nextImages.map((image) => image.pathname),
          hero: nextImages.find((image) => image.isHero)?.pathname ?? null,
          home: nextImages
            .filter((image) => image.isHome)
            .sort((a, b) => (a.homeIndex ?? 0) - (b.homeIndex ?? 0))
            .map((image) => image.pathname),
          focalPoints: Object.fromEntries(
            nextImages.map((image) => [image.pathname, image.focalPoint])
          ),
          tags: Object.fromEntries(
            nextImages.map((image) => [image.pathname, image.tags ?? []])
          ),
          urls: Object.fromEntries(
            nextImages.map((image) => [image.pathname, image.url])
          ),
        }),
      }));

      const data: unknown = await response.json().catch(() => null);
      if (response.status === 409) {
        const payload = parseImagesPayload(data);
        applyPayload(category, payload.images, payload.updatedAt);
        setActionError(
          errorText(data, "La galería cambió en otra acción. Ya se actualizó la lista.")
        );
        return;
      }

      if (!response.ok) {
        setActionError(errorText(data, "No se pudo guardar el orden"));
        await loadImages(category);
        return;
      }

      const payload = parseImagesPayload(data);
      if (payload.updatedAt) layoutVersionRef.current = payload.updatedAt;
      setSaveMessage("Cambios guardados.");
    } catch {
      setActionError("Error de red al guardar el orden.");
      await loadImages(category);
    } finally {
      setSaving(false);
    }
  };

  const applyImages = (nextImages: GalleryImage[]) => {
    setImages(nextImages);
    void persistLayout(nextImages);
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) {
      return;
    }
    applyImages(moveItem(images, index, target));
  };

  const previewImages =
    dragFrom !== null && hoverIndex !== null
      ? moveItem(images, dragFrom, hoverIndex)
      : images;

  const previewIndexByUrl = new Map(
    previewImages.map((image, index) => [image.url, index])
  );

  const finishDrag = () => {
    const from = dragFromRef.current;
    const to = hoverIndexRef.current;
    dragFromRef.current = null;
    hoverIndexRef.current = null;
    slotRectsRef.current = [];
    setDragFrom(null);
    setHoverIndex(null);

    if (from === null || to === null || from === to) {
      return;
    }

    applyImages(moveItem(imagesRef.current, from, to));
  };

  const updateStatus = (id: string, patch: Partial<UploadStatus>) => {
    setStatuses((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const processFiles = async (fileList: FileList | File[]) => {
    const batchCategory = categoryRef.current;
    const files = Array.from(fileList).filter((file) => {
      return (
        ACCEPTED_TYPES.includes(file.type) ||
        /\.(jpe?g|png|webp)$/i.test(file.name)
      );
    });

    if (files.length === 0) {
      setSummary("");
      setStatuses([
        {
          id: "invalid",
          name: "archivos",
          state: "error",
          message: "No se encontraron imágenes válidas (JPG, PNG o WebP).",
        },
      ]);
      return;
    }

    setUploading(true);
    setSummary("");
    setActionError("");
    setStatuses(
      files.map((file, index) => ({
        id: `${index}-${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        state: "checking",
      }))
    );

    let uploaded = 0;
    let duplicates = 0;
    let errors = 0;

    const existingHashes = new Set<string>();
    try {
      const hashesResponse = await adminFetch("/api/images/hashes");
      if (hashesResponse.ok) {
        const hashesData: unknown = await hashesResponse.json();
        for (const hash of parseKnownHashes(hashesData)) {
          existingHashes.add(hash);
        }
      }
    } catch {
      // Si no se pueden leer los hashes, el servidor sigue rechazando duplicados.
    }

    const seenInBatch = new Set<string>();

    for (const [index, file] of files.entries()) {
      const id = `${index}-${file.name}-${file.size}-${file.lastModified}`;
      try {
        updateStatus(id, { state: "checking" });
        const originalHash = await sha256Blob(file);

        if (existingHashes.has(originalHash) || seenInBatch.has(originalHash)) {
          duplicates += 1;
          updateStatus(id, {
            state: "duplicate",
            message: "Ya estaba en la galería, se omitió.",
          });
          continue;
        }

        seenInBatch.add(originalHash);
        updateStatus(id, { state: "compressing" });
        const compressed = await compressPhoto(file);

        if (compressed.size > MAX_UPLOAD_BYTES) {
          seenInBatch.delete(originalHash);
          errors += 1;
          updateStatus(id, {
            state: "error",
            message:
              "Sigue pesando más de 1.5 MB después de comprimirla. Prueba con otra foto.",
          });
          continue;
        }

        updateStatus(id, { state: "uploading" });
        const formData = new FormData();
        formData.append(
          "file",
          compressed,
          file.name.replace(/\.[^.]+$/, ".jpg")
        );
        formData.append("category", batchCategory);
        formData.append("originalName", file.name);
        formData.append("originalHash", originalHash);

        const { response, data, listed } = await enqueueAdminWrite(async () => {
          const response = await adminFetch("/api/images/upload", {
            method: "POST",
            body: formData,
          });
          const data: unknown = await response.json().catch(() => null);
          if (!response.ok) return { response, data, listed: false };

          const payload = parseImagesPayload(data);
          const uploadedPath =
            typeof data === "object" &&
            data !== null &&
            "pathname" in data &&
            typeof data.pathname === "string"
              ? data.pathname
              : "";
          const listed = Boolean(
            uploadedPath && payload.images.some((image) => image.pathname === uploadedPath),
          );
          if (listed) applyPayload(batchCategory, payload.images, payload.updatedAt);
          return { response, data, listed };
        });

        if (response.status === 409) {
          existingHashes.add(originalHash);
          duplicates += 1;
          updateStatus(id, {
            state: "duplicate",
            message: errorText(data, "Ya estaba en la galería, se omitió."),
          });
          continue;
        }

        if (!response.ok) {
          seenInBatch.delete(originalHash);
          errors += 1;
          updateStatus(id, {
            state: "error",
            message: errorText(data, "No se pudo subir. Inténtalo otra vez."),
          });
          continue;
        }

        if (!listed) {
          seenInBatch.delete(originalHash);
          errors += 1;
          updateStatus(id, {
            state: "error",
            message: "La foto no apareció en la galería. Inténtalo otra vez.",
          });
          continue;
        }

        existingHashes.add(originalHash);
        uploaded += 1;
        updateStatus(id, { state: "done" });
      } catch {
        errors += 1;
        updateStatus(id, {
          state: "error",
          message: "No se pudo preparar o subir la foto. Revisa la conexión e inténtalo otra vez.",
        });
      }
    }

    const parts: string[] = [];
    if (uploaded) parts.push(uploaded === 1 ? "1 foto añadida" : `${uploaded} fotos añadidas`);
    if (duplicates) {
      parts.push(duplicates === 1 ? "1 ya estaba y se omitió" : `${duplicates} ya estaban y se omitieron`);
    }
    if (errors) parts.push(errors === 1 ? "1 no se pudo subir" : `${errors} no se pudieron subir`);
    setSummary(parts.length ? `${parts.join(". ")}.` : "");
    setUploading(false);
  };

  const handleDelete = async (image: GalleryImage) => {
    const confirmed = window.confirm(
      `¿Eliminar «${image.alt}»? Esta acción no se puede deshacer.`
    );
    if (!confirmed) {
      return;
    }

    await enqueueAdminWrite(async () => {
    const selected = categoryRef.current;
    const previous = imagesRef.current;
    const previousVersion = layoutVersionRef.current;
    const next = previous.filter((item) => item.pathname !== image.pathname);
    imagesRef.current = next;
    setImages(next);
    setDeletingUrl(image.url);
    setDeleteMessage("Eliminando…");
    setActionError("");
    setSaveMessage("");

    try {
      const response = await adminFetch("/api/images/delete", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: image.url, pathname: image.pathname }),
      });
      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        imagesRef.current = previous;
        layoutVersionRef.current = previousVersion;
        setImages(previous);
        setDeleteMessage("");
        setActionError(errorText(data, "No se pudo eliminar la foto. Sigue en la galería."));
        return;
      }

      const payload = parseImagesPayload(data);
      if (
        typeof data === "object" &&
        data !== null &&
        "images" in data &&
        Array.isArray(data.images)
      ) {
        applyPayload(selected, payload.images, payload.updatedAt);
      }
      setDeleteMessage("Foto eliminada.");
    } catch {
      imagesRef.current = previous;
      layoutVersionRef.current = previousVersion;
      setImages(previous);
      setDeleteMessage("");
      setActionError("Error de red al eliminar la foto. Sigue en la galería.");
    } finally {
      setDeletingUrl(null);
    }
    });
  };

  return (
    <div className="space-y-8">
      <div className={fixedCategory ? "hidden" : undefined}>
        <p className="text-sm text-muted-foreground mb-3">Categoría</p>
        <div className="flex flex-wrap gap-2">
          {GALLERY_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`px-5 py-2 rounded-full text-sm border transition-colors cursor-pointer ${
                category === item
                  ? "bg-foreground text-background border-foreground"
                  : "border-border text-muted-foreground hover:text-foreground hover:border-foreground"
              }`}
            >
              {GALLERY_CATEGORY_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          if (event.dataTransfer.types.includes("Files")) {
            setIsDraggingFiles(true);
          }
        }}
        onDragLeave={() => setIsDraggingFiles(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDraggingFiles(false);
          const dropped = Array.from(event.dataTransfer.files);
          if (dropped.length > 0) {
            void processFiles(dropped);
          }
        }}
        onClick={() => inputRef.current?.click()}
        className={`border border-dashed rounded-2xl px-6 py-12 text-center cursor-pointer transition-colors ${
          isDraggingFiles
            ? "border-foreground bg-secondary"
            : "border-border hover:border-foreground"
        } ${uploading ? "pointer-events-none opacity-70" : ""}`}
      >
        <Upload className="mx-auto mb-3 text-muted-foreground" size={28} />
        <p className="font-serif text-lg mb-1">
          Arrastra fotos aquí o haz clic para seleccionar
        </p>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Se comprimen en el navegador (~500 KB, máx. 2000 px, JPEG) antes de
          subirlas. Si una foto ya está en la galería, se omite.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          className="hidden"
          onChange={(event) => {
            const selected = event.target.files;
            if (!selected || selected.length === 0) return;
            const picked = Array.from(selected);
            event.target.value = "";
            void processFiles(picked);
          }}
        />
      </div>

      {summary ? (
        <p className="text-sm text-foreground" role="status">
          {summary}
        </p>
      ) : null}
      {statuses.length > 0 ? (
        <ul className="space-y-2 text-sm" aria-live="polite">
          {statuses.map((status) => (
            <li key={status.id}>
              {status.state === "checking" && (
                <span className="text-muted-foreground">
                  Comprobando {status.name}...
                </span>
              )}
              {status.state === "compressing" && (
                <span className="text-muted-foreground">
                  Comprimiendo {status.name}...
                </span>
              )}
              {status.state === "uploading" && (
                <span className="text-muted-foreground">
                  Subiendo {status.name}...
                </span>
              )}
              {status.state === "done" && (
                <span className="text-green-700">Subida: {status.name}</span>
              )}
              {status.state === "duplicate" && (
                <span className="text-amber-700">
                  {status.name}: {status.message ?? "Duplicada, se omitió."}
                </span>
              )}
              {status.state === "error" && (
                <span className="text-red-600" role="alert">
                  {status.name}: {status.message ?? "Error"}
                </span>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      <div>
        <h2 className="font-serif text-xl font-bold mb-2">
          Fotos actuales · {GALLERY_CATEGORY_LABELS[category]}
        </h2>
        <p className="text-sm text-muted-foreground mb-4">
          Arrastra las tarjetas para ver cómo queda el orden antes de soltar.
          La mira ajusta qué parte se ve en la miniatura. Etiquetas = filtros de
          la galería. Las fotos de la portada y de las tarjetas se cambian con el
          lápiz directamente en la página.
        </p>
        {deleteMessage ? (
          <p
            className={`text-sm mb-3 ${deleteMessage.startsWith("Eliminando") ? "text-muted-foreground" : "text-green-700"}`}
            role="status"
          >
            {deleteMessage}
          </p>
        ) : null}
        {saving ? (
          <p className="text-sm text-muted-foreground mb-3">Guardando...</p>
        ) : null}
        {saveMessage ? (
          <p className="text-sm text-green-700 mb-3">{saveMessage}</p>
        ) : null}
        {actionError ? (
          <p className="text-sm text-red-600 mb-3" role="alert">
            {actionError}
          </p>
        ) : null}
        {loading ? (
          <p className="text-muted-foreground">Cargando fotos...</p>
        ) : loadError ? (
          <p className="text-red-600" role="alert">
            {loadError}
          </p>
        ) : images.length === 0 ? (
          <p className="text-muted-foreground">
            Todavía no hay fotos en esta categoría.
          </p>
        ) : (
          <div
            ref={gridRef}
            onPointerDownCapture={(event) => {
              const target = event.target;
              suppressDragRef.current =
                target instanceof Element && Boolean(target.closest("[data-no-drag]"));
            }}
            onDragOver={(event) => {
              if (event.dataTransfer.types.includes("Files")) {
                return;
              }
              if (dragFromRef.current === null) {
                return;
              }
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
              const overIndex = slotIndexFromPoint(
                slotRectsRef.current,
                event.clientX,
                event.clientY
              );
              if (overIndex === null || overIndex === hoverIndexRef.current) {
                return;
              }
              hoverIndexRef.current = overIndex;
              setHoverIndex(overIndex);
            }}
            onDrop={(event) => {
              event.preventDefault();
              finishDrag();
            }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3"
          >
            {images.map((image, index) => {
              const previewIndex = previewIndexByUrl.get(image.url) ?? index;
              const origin = slotRectsRef.current[index];
              const target = slotRectsRef.current[previewIndex];
              const isDragging = dragFrom === index;
              const dx =
                origin && target ? target.left - origin.left : 0;
              const dy = origin && target ? target.top - origin.top : 0;
              const isPreviewing = dragFrom !== null && (dx !== 0 || dy !== 0);

              return (
              <div
                key={image.url}
                data-slot="true"
                draggable
                onDragStart={(event) => {
                  if (suppressDragRef.current) {
                    event.preventDefault();
                    event.stopPropagation();
                    return;
                  }
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", String(index));
                  const cards =
                    gridRef.current?.querySelectorAll<HTMLElement>(
                      "[data-slot]"
                    );
                  slotRectsRef.current = cards
                    ? Array.from(cards, (card) => card.getBoundingClientRect())
                    : [];
                  dragFromRef.current = index;
                  hoverIndexRef.current = index;
                  setDragFrom(index);
                  setHoverIndex(index);
                }}
                onDragEnd={finishDrag}
                className={`relative overflow-hidden rounded-xl bg-muted aspect-[3/4] cursor-grab active:cursor-grabbing ${
                  isDragging ? "opacity-40 ring-2 ring-foreground/30 z-10" : ""
                }`}
                style={{
                  transform: isPreviewing
                    ? `translate(${dx}px, ${dy}px)`
                    : undefined,
                  transition:
                    dragFrom === null
                      ? undefined
                      : "transform 180ms cubic-bezier(0.2, 0.8, 0.2, 1)",
                  zIndex: isDragging ? 10 : isPreviewing ? 2 : 1,
                }}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover pointer-events-none"
                  style={focalPointStyle(image.focalPoint)}
                  draggable={false}
                />
                <span className="absolute top-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                  {previewIndex + 1}
                </span>
                <div className="absolute top-2 right-2 flex gap-1" data-no-drag>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      setFocalImage(image);
                    }}
                    className="bg-black/60 text-white hover:text-white cursor-pointer rounded-full p-1.5"
                    aria-label={`Ajustar recorte de ${image.alt}`}
                    title="Ajustar recorte"
                  >
                    <Crosshair size={14} />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.stopPropagation();
                      setTagsImage(image);
                    }}
                    className={`bg-black/60 cursor-pointer rounded-full p-1.5 ${
                      image.tags?.length
                        ? "text-white"
                        : "text-white/80 hover:text-white"
                    }`}
                    aria-label={`Etiquetas de ${image.alt}`}
                    title="Etiquetas"
                  >
                    <Tags size={14} />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(event) => event.stopPropagation()}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      void handleDelete(image);
                    }}
                    disabled={deletingUrl === image.url}
                    className="bg-black/60 text-white hover:text-red-300 disabled:opacity-50 cursor-pointer rounded-full p-1.5"
                    aria-label={`Eliminar ${image.alt}`}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
                <div
                  className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-2 space-y-2"
                  data-no-drag
                  onPointerDown={(event) => event.stopPropagation()}
                >
                  <p className="text-white text-xs truncate">{image.alt}</p>
                  {image.tags?.length ? (
                    <p className="text-white/75 text-[10px] truncate">
                      {image.tags.join(" · ")}
                    </p>
                  ) : null}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(index, -1)}
                        disabled={index === 0}
                        className="text-white disabled:opacity-30 cursor-pointer p-1"
                        aria-label="Mover a la izquierda"
                      >
                        <ChevronLeft size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(index, 1)}
                        disabled={index === images.length - 1}
                        className="text-white disabled:opacity-30 cursor-pointer p-1"
                        aria-label="Mover a la derecha"
                      >
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>
      {focalImage ? (
        <FocalPointEditor
          image={
            images.find((item) => item.url === focalImage.url) ?? focalImage
          }
          onChange={(point) => {
            setImages((current) =>
              current.map((item) =>
                item.url === focalImage.url
                  ? { ...item, focalPoint: point }
                  : item
              )
            );
          }}
          onClose={() => {
            setFocalImage(null);
            void persistLayout(imagesRef.current);
          }}
        />
      ) : null}
      {tagsImage ? (
        <TagsEditor
          image={
            images.find((item) => item.url === tagsImage.url) ?? tagsImage
          }
          suggestedTags={uniquePhotoTags(images)}
          onChange={(tags) => {
            setImages((current) =>
              current.map((item) =>
                item.url === tagsImage.url ? { ...item, tags } : item
              )
            );
          }}
          onClose={() => {
            setTagsImage(null);
            void persistLayout(imagesRef.current);
          }}
        />
      ) : null}
    </div>
  );
}
