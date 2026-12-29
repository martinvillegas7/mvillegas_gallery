import { fetchBlobJson, mutateBlobJson } from "@/lib/blob-json";
import { BLOG_CACHE_TAG, revalidateBlogCache } from "@/lib/gallery-cache";
import {
  applyBlogInput,
  BLOG_PATHNAME,
  EMPTY_BLOG_STORE,
  findPost,
  parseBlogStore,
  publishedPosts,
  type BlogDraftInput,
  type BlogPost,
  type BlogStore,
} from "@/lib/blog-types";

export {
  BLOG_INDEX_PATH,
  BLOG_PATHNAME,
  formatBlogDate,
  publishedPosts,
  readingTimeMinutes,
  type BlogPost,
  type BlogStore,
} from "@/lib/blog-types";

export async function getBlogStore(options?: { fresh?: boolean }): Promise<BlogStore> {
  const data = await fetchBlobJson(BLOG_PATHNAME, {
    fresh: options?.fresh,
    tag: BLOG_CACHE_TAG,
  });
  return parseBlogStore(data ?? EMPTY_BLOG_STORE);
}

export async function getPublishedPosts(options?: { fresh?: boolean }): Promise<BlogPost[]> {
  return publishedPosts(await getBlogStore(options));
}

export async function getPublishedPost(slug: string, options?: { fresh?: boolean }): Promise<BlogPost | null> {
  const post = findPost(await getBlogStore(options), slug);
  return post?.status === "publicado" ? post : null;
}

export async function getAdminPost(slug: string): Promise<BlogPost | null> {
  return findPost(await getBlogStore({ fresh: true }), slug);
}

async function saveStore(mutator: (store: BlogStore) => BlogStore): Promise<BlogStore> {
  const store = await mutateBlobJson(
    BLOG_PATHNAME,
    EMPTY_BLOG_STORE,
    (data) => parseBlogStore(data ?? EMPTY_BLOG_STORE),
    (current) => {
      const next = mutator({ updatedAt: current.updatedAt, posts: current.posts.map((post) => ({ ...post, tags: [...post.tags], cover: post.cover ? { ...post.cover } : null })) });
      next.updatedAt = Date.now();
      next.posts = parseBlogStore(next).posts;
      return next;
    },
  );
  revalidateBlogCache();
  return store;
}

export async function createBlogPost(input: BlogDraftInput): Promise<BlogPost> {
  let created: BlogPost | null = null;
  await saveStore((store) => {
    created = applyBlogInput(null, input, store.posts.map((post) => post.slug));
    return { ...store, posts: [created, ...store.posts] };
  });
  if (!created) throw new Error("No se pudo crear el artículo");
  return created;
}

export async function updateBlogPost(slug: string, input: BlogDraftInput): Promise<BlogPost> {
  let updated: BlogPost | null = null;
  await saveStore((store) => {
    const current = findPost(store, slug);
    if (!current) throw new Error("Artículo no encontrado");
    updated = applyBlogInput(
      current,
      input,
      store.posts.map((post) => post.slug),
    );
    return {
      ...store,
      posts: store.posts.map((post) => (post.slug === slug ? updated! : post)),
    };
  });
  if (!updated) throw new Error("No se pudo guardar el artículo");
  return updated;
}

export async function deleteBlogPost(slug: string): Promise<void> {
  await saveStore((store) => {
    if (!findPost(store, slug)) throw new Error("Artículo no encontrado");
    return { ...store, posts: store.posts.filter((post) => post.slug !== slug) };
  });
}

export function relatedPosts(post: BlogPost, posts: BlogPost[], limit = 3): BlogPost[] {
  const others = posts.filter((item) => item.slug !== post.slug && item.status === "publicado");
  const scored = others
    .map((item) => {
      let score = 0;
      if (item.category && item.category === post.category) score += 3;
      score += item.tags.filter((tag) => post.tags.includes(tag)).length;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || (b.item.publishedAt ?? 0) - (a.item.publishedAt ?? 0));
  return scored.slice(0, limit).map((entry) => entry.item);
}
