import { slugify } from "@/lib/slugify";

export const BLOG_PATHNAME = "blog-posts.json";
export const BLOG_INDEX_PATH = "/blog";

export const BLOG_STATUSES = ["borrador", "publicado"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export const BLOG_CATEGORIES = [
  "Equipo",
  "Fauna",
  "Consejos",
  "Detrás de cámaras",
  "Naturaleza",
  "Viajes",
  "Oficio",
] as const;

export type BlogCover = {
  pathname: string;
  url: string;
  alt: string;
};

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string;
  tags: string[];
  cover: BlogCover | null;
  status: BlogStatus;
  publishedAt: number | null;
  createdAt: number;
  updatedAt: number;
};

export type BlogStore = {
  updatedAt: number;
  posts: BlogPost[];
};

export const EMPTY_BLOG_STORE: BlogStore = { updatedAt: 0, posts: [] };

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_TITLE = 160;
const MAX_EXCERPT = 320;
const MAX_BODY = 80_000;
const MAX_TAGS = 12;
const MAX_TAG = 40;
const MAX_CATEGORY = 60;
const MAX_ALT = 180;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function asNumber(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

export function isBlogStatus(value: unknown): value is BlogStatus {
  return value === "borrador" || value === "publicado";
}

export function isBlogSlug(value: string): boolean {
  return value.length > 0 && value.length <= 80 && SLUG_RE.test(value);
}

export function uniqueSlug(base: string, taken: Iterable<string>, current?: string): string {
  const used = new Set([...taken].filter((slug) => slug !== current));
  const root = slugify(base) || "articulo";
  if (!used.has(root)) return root;
  for (let n = 2; n < 1000; n += 1) {
    const next = `${root}-${n}`.slice(0, 80);
    if (!used.has(next)) return next;
  }
  return `${root}-${Date.now()}`.slice(0, 80);
}

function parseCover(value: unknown): BlogCover | null {
  if (!isRecord(value)) return null;
  const pathname = asString(value.pathname, 240);
  const url = asString(value.url, 500);
  if (!pathname || !url) return null;
  if (!/^https?:\/\//.test(url) && !url.startsWith("/")) return null;
  return {
    pathname,
    url,
    alt: asString(value.alt, MAX_ALT) || "Fotografía de Martín Villegas",
  };
}

function parseTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const tags: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const tag = item.trim().slice(0, MAX_TAG);
    if (!tag || tags.includes(tag)) continue;
    tags.push(tag);
    if (tags.length >= MAX_TAGS) break;
  }
  return tags;
}

export function parseBlogPost(value: unknown): BlogPost | null {
  if (!isRecord(value)) return null;
  const title = asString(value.title, MAX_TITLE);
  const slug = asString(value.slug, 80);
  if (!title || !isBlogSlug(slug)) return null;
  const status = isBlogStatus(value.status) ? value.status : "borrador";
  const createdAt = asNumber(value.createdAt) || Date.now();
  const updatedAt = asNumber(value.updatedAt) || createdAt;
  const publishedAt = status === "publicado" ? asNumber(value.publishedAt) || updatedAt : asNumber(value.publishedAt) || null;
  return {
    id: asString(value.id, 80) || slug,
    slug,
    title,
    excerpt: asString(value.excerpt, MAX_EXCERPT),
    body: typeof value.body === "string" ? value.body.slice(0, MAX_BODY) : "",
    category: asString(value.category, MAX_CATEGORY),
    tags: parseTags(value.tags),
    cover: parseCover(value.cover),
    status,
    publishedAt: publishedAt || null,
    createdAt,
    updatedAt,
  };
}

export function parseBlogStore(value: unknown): BlogStore {
  if (!isRecord(value)) return { updatedAt: 0, posts: [] };
  const posts: BlogPost[] = [];
  const seen = new Set<string>();
  if (Array.isArray(value.posts)) {
    for (const item of value.posts) {
      const post = parseBlogPost(item);
      if (!post || seen.has(post.slug)) continue;
      seen.add(post.slug);
      posts.push(post);
    }
  }
  posts.sort((a, b) => (b.publishedAt ?? b.updatedAt) - (a.publishedAt ?? a.updatedAt));
  return { updatedAt: asNumber(value.updatedAt), posts };
}

export function publishedPosts(store: BlogStore): BlogPost[] {
  return store.posts.filter((post) => post.status === "publicado");
}

export function findPost(store: BlogStore, slug: string): BlogPost | null {
  return store.posts.find((post) => post.slug === slug) ?? null;
}

export function readingTimeMinutes(markdown: string): number {
  const words = markdown
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/[#>*_`~\-]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function formatBlogDate(timestamp: number, locale = "es-CO"): string {
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(timestamp));
}

export type BlogDraftInput = {
  title?: unknown;
  slug?: unknown;
  excerpt?: unknown;
  body?: unknown;
  category?: unknown;
  tags?: unknown;
  cover?: unknown;
  status?: unknown;
};

export function applyBlogInput(current: BlogPost | null, input: BlogDraftInput, taken: string[]): BlogPost {
  const now = Date.now();
  const title = asString(input.title, MAX_TITLE) || current?.title || "";
  if (!title) throw new Error("El título es obligatorio");

  const requested = asString(input.slug, 80) || slugify(title) || current?.slug || "articulo";
  const slug = uniqueSlug(requested, taken, current?.slug);
  if (!isBlogSlug(slug)) throw new Error("El slug no es válido");

  const status = isBlogStatus(input.status) ? input.status : current?.status ?? "borrador";
  const excerpt = input.excerpt === undefined ? current?.excerpt ?? "" : asString(input.excerpt, MAX_EXCERPT);
  const body = input.body === undefined ? current?.body ?? "" : typeof input.body === "string" ? input.body.slice(0, MAX_BODY) : "";
  const category = input.category === undefined ? current?.category ?? "" : asString(input.category, MAX_CATEGORY);
  const tags = input.tags === undefined ? current?.tags ?? [] : parseTags(input.tags);
  const cover = input.cover === undefined ? current?.cover ?? null : input.cover === null ? null : parseCover(input.cover);

  if (status === "publicado" && !excerpt) {
    throw new Error("Para publicar hace falta un extracto o meta descripción");
  }
  if (status === "publicado" && !body.trim()) {
    throw new Error("Para publicar hace falta el texto del artículo");
  }

  const publishedAt =
    status === "publicado" ? current?.publishedAt || now : current?.publishedAt ?? null;

  return {
    id: current?.id ?? crypto.randomUUID(),
    slug,
    title,
    excerpt,
    body,
    category,
    tags,
    cover,
    status,
    publishedAt,
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
  };
}
