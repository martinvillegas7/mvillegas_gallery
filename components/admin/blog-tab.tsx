"use client";

import { useEffect, useMemo, useState } from "react";
import imageCompression from "browser-image-compression";
import { Eye, ImagePlus, Plus, Trash2 } from "lucide-react";
import BlogMarkdown from "@/components/blog-markdown";
import { PhotoChooser } from "@/components/admin/edit-mode";
import { adminFetch, enqueueAdminWrite, readApiError } from "@/components/admin/session";
import {
  BLOG_CATEGORIES,
  formatBlogDate,
  readingTimeMinutes,
  type BlogCover,
  type BlogPost,
  type BlogStatus,
  type BlogStore,
} from "@/lib/blog-types";
import { slugify } from "@/lib/slugify";
import { sha256Blob } from "@/lib/file-hash";
import { optimizedSrc } from "@/lib/optimized-image";
import type { GalleryImage } from "@/lib/gallery-types";

const FIELD =
  "w-full rounded-2xl border border-border bg-white px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-foreground/20";
const BTN_DARK =
  "inline-flex items-center justify-center gap-2 rounded-full bg-[#141414] text-white px-5 py-2.5 text-sm cursor-pointer disabled:opacity-50";
const BTN_LIGHT =
  "inline-flex items-center justify-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm cursor-pointer hover:border-foreground/40 disabled:opacity-50";

type Draft = {
  title: string;
  slug: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string;
  cover: BlogCover | null;
  status: BlogStatus;
};

const EMPTY_DRAFT: Draft = {
  title: "",
  slug: "",
  excerpt: "",
  body: "",
  category: "Fauna",
  tags: "",
  cover: null,
  status: "borrador",
};

function fromPost(post: BlogPost): Draft {
  return {
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    body: post.body,
    category: post.category,
    tags: post.tags.join(", "),
    cover: post.cover,
    status: post.status,
  };
}

function payload(draft: Draft, status: BlogStatus) {
  return {
    title: draft.title,
    slug: draft.slug || slugify(draft.title),
    excerpt: draft.excerpt,
    body: draft.body,
    category: draft.category,
    tags: draft.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    cover: draft.cover,
    status,
  };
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

export default function BlogTab() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<BlogPost | "new" | null>(null);

  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await adminFetch("/api/blog", { cache: "no-store" });
      if (!response.ok) {
        setError(await readApiError(response, "No se pudieron cargar los artículos"));
        setPosts([]);
        return;
      }
      const data = (await response.json()) as BlogStore;
      setPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch {
      setError("Error de red al cargar el blog.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  if (editing) {
    return (
      <BlogEditor
        post={editing === "new" ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={async () => {
          setEditing(null);
          await load();
        }}
      />
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <p className="text-sm text-muted-foreground">
          Los artículos en borrador no salen en la web, el sitemap ni /llms.txt.
        </p>
        <button type="button" onClick={() => setEditing("new")} className={BTN_DARK}>
          <Plus size={15} /> Nuevo artículo
        </button>
      </div>
      {error ? (
        <p className="text-sm text-red-600 mb-4" role="alert">
          {error}
        </p>
      ) : null}
      {loading ? (
        <p className="text-sm text-muted-foreground">Cargando artículos…</p>
      ) : posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Todavía no hay artículos. Crea el primero.</p>
      ) : (
        <ul className="space-y-3">
          {posts.map((post) => (
            <li key={post.id} className="rounded-2xl border border-border bg-white/60 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium">{post.title}</p>
                <p className="text-sm text-muted-foreground">
                  {post.status === "publicado" ? "Publicado" : "Borrador"}
                  {post.publishedAt ? ` · ${formatBlogDate(post.publishedAt)}` : ""}
                  {` · /blog/${post.slug}`}
                </p>
              </div>
              <button type="button" onClick={() => setEditing(post)} className={BTN_LIGHT}>
                Editar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function BlogEditor({
  post,
  onClose,
  onSaved,
}: {
  post: BlogPost | null;
  onClose: () => void;
  onSaved: () => Promise<void>;
}) {
  const [draft, setDraft] = useState<Draft>(post ? fromPost(post) : EMPTY_DRAFT);
  const [slugLocked, setSlugLocked] = useState(Boolean(post));
  const [preview, setPreview] = useState(false);
  const [picker, setPicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const minutes = useMemo(() => readingTimeMinutes(draft.body), [draft.body]);

  const setField = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  const save = async (status: BlogStatus) => {
    setSaving(true);
    setError("");
    try {
      const body = payload(draft, status);
      const response = await enqueueAdminWrite(() =>
        adminFetch(post ? `/api/blog/${post.slug}` : "/api/blog", {
          method: post ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }),
      );
      if (!response.ok) {
        setError(await readApiError(response, "No se pudo guardar el artículo"));
        return;
      }
      await onSaved();
    } catch {
      setError("Error de red al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!post) return;
    if (!window.confirm("¿Borrar este artículo? Esta acción no se puede deshacer.")) return;
    setSaving(true);
    setError("");
    try {
      const response = await enqueueAdminWrite(() => adminFetch(`/api/blog/${post.slug}`, { method: "DELETE" }));
      if (!response.ok) {
        setError(await readApiError(response, "No se pudo borrar el artículo"));
        return;
      }
      await onSaved();
    } catch {
      setError("Error de red al borrar.");
    } finally {
      setSaving(false);
    }
  };

  const uploadCover = async (file: File) => {
    setUploading(true);
    setError("");
    try {
      const originalHash = await sha256Blob(file);
      const compressed = await compressPhoto(file);
      const form = new FormData();
      form.set("file", compressed);
      form.set("category", "naturaleza");
      form.set("originalName", file.name);
      form.set("originalHash", originalHash);
      const response = await adminFetch("/api/images/upload", { method: "POST", body: form });
      const data: unknown = await response.json().catch(() => null);
      if (!response.ok) {
        if (
          response.status === 409 &&
          typeof data === "object" &&
          data !== null &&
          "pathname" in data &&
          typeof data.pathname === "string"
        ) {
          setError("Esa foto ya estaba en la galería. Elígela desde las fotos existentes.");
          return;
        }
        setError(await readApiError(response, "No se pudo subir la foto"));
        return;
      }
      if (typeof data === "object" && data !== null && "url" in data && "pathname" in data) {
        const url = String((data as { url: string }).url);
        const pathname = String((data as { pathname: string }).pathname);
        setField("cover", { url, pathname, alt: draft.title || "Fotografía de Martín Villegas" });
      }
    } catch {
      setError("Error de red al subir la foto.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button type="button" onClick={onClose} className={BTN_LIGHT}>
          Volver a la lista
        </button>
        <p className="text-sm text-muted-foreground">{minutes} min de lectura</p>
      </div>

      <label className="block text-sm text-muted-foreground mb-2">Título</label>
      <input
        value={draft.title}
        onChange={(event) => {
          const title = event.target.value;
          setDraft((current) => ({
            ...current,
            title,
            slug: slugLocked ? current.slug : slugify(title),
          }));
        }}
        className={`${FIELD} mb-4`}
      />

      <label className="block text-sm text-muted-foreground mb-2">Slug (dirección del artículo)</label>
      <input
        value={draft.slug}
        onChange={(event) => {
          setSlugLocked(true);
          setField("slug", slugify(event.target.value));
        }}
        className={`${FIELD} mb-4`}
      />

      <label className="block text-sm text-muted-foreground mb-2">Extracto y meta descripción</label>
      <textarea
        value={draft.excerpt}
        onChange={(event) => setField("excerpt", event.target.value)}
        rows={3}
        className={`${FIELD} mb-4`}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Categoría</label>
          <input
            list="blog-categories"
            value={draft.category}
            onChange={(event) => setField("category", event.target.value)}
            className={FIELD}
          />
          <datalist id="blog-categories">
            {BLOG_CATEGORIES.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
        </div>
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Etiquetas, separadas por coma</label>
          <input value={draft.tags} onChange={(event) => setField("tags", event.target.value)} className={FIELD} />
        </div>
      </div>

      <div className="mb-6">
        <p className="text-sm text-muted-foreground mb-2">Foto de portada</p>
        {draft.cover ? (
          <div className="relative mb-3 overflow-hidden rounded-2xl bg-muted aspect-[16/9] max-w-xl">
            <img src={optimizedSrc(draft.cover.url, 1080)} alt={draft.cover.alt} className="absolute inset-0 w-full h-full object-cover" />
          </div>
        ) : null}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setPicker(true)} className={BTN_LIGHT}>
            Elegir de la galería
          </button>
          <label className={`${BTN_LIGHT} ${uploading ? "opacity-50" : ""}`}>
            <ImagePlus size={15} /> {uploading ? "Subiendo…" : "Subir foto nueva"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={uploading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void uploadCover(file);
              }}
            />
          </label>
          {draft.cover ? (
            <button type="button" onClick={() => setField("cover", null)} className={BTN_LIGHT}>
              Quitar portada
            </button>
          ) : null}
        </div>
        {draft.cover ? (
          <input
            value={draft.cover.alt}
            onChange={(event) => setField("cover", { ...draft.cover!, alt: event.target.value })}
            className={`${FIELD} mt-3`}
            placeholder="Texto alternativo de la portada"
          />
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-3 mb-2">
        <label className="text-sm text-muted-foreground">Texto en Markdown</label>
        <button type="button" onClick={() => setPreview((value) => !value)} className={BTN_LIGHT}>
          <Eye size={15} /> {preview ? "Editar" : "Vista previa"}
        </button>
      </div>
      {preview ? (
        <div className="rounded-2xl border border-border bg-white px-4 py-5 mb-4">
          <BlogMarkdown source={draft.body || "Escribe el artículo para ver la vista previa."} />
        </div>
      ) : (
        <textarea
          value={draft.body}
          onChange={(event) => setField("body", event.target.value)}
          rows={16}
          className={`${FIELD} mb-4 font-mono text-sm leading-relaxed`}
          placeholder={"## Un subtítulo\n\nEscribe aquí. Usa **negrita**, listas y [enlaces](/naturaleza)."}
        />
      )}

      {error ? (
        <p className="text-sm text-red-600 mb-4" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {post ? (
          <button type="button" disabled={saving} onClick={() => void remove()} className={BTN_LIGHT}>
            <Trash2 size={15} /> Borrar
          </button>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={saving} onClick={() => void save("borrador")} className={BTN_LIGHT}>
            Guardar borrador
          </button>
          <button type="button" disabled={saving} onClick={() => void save("publicado")} className={BTN_DARK}>
            {saving ? "Guardando…" : "Publicar"}
          </button>
        </div>
      </div>

      {picker ? (
        <PhotoChooser
          current={draft.cover ? [draft.cover.pathname] : []}
          defaultCategory="naturaleza"
          title="Elegir portada"
          onPick={(image: GalleryImage) => {
            setField("cover", {
              pathname: image.pathname,
              url: image.url,
              alt: image.alt || draft.title || "Fotografía de Martín Villegas",
            });
            setPicker(false);
          }}
          onClose={() => setPicker(false)}
        />
      ) : null}
    </div>
  );
}
