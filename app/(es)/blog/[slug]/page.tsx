import { notFound } from "next/navigation";
import BlogArticlePage from "@/views/blog-article-page";
import { blogPostMetadata } from "@/lib/blog-metadata";
import { getPublishedPost, getPublishedPosts } from "@/lib/blog";
import { isBlogSlug } from "@/lib/blog-types";

export const revalidate = 300;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPublishedPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isBlogSlug(slug)) return { title: "Artículo · Martín Villegas", robots: { index: false, follow: false } };
  const post = await getPublishedPost(slug);
  if (!post) return { title: "Artículo · Martín Villegas", robots: { index: false, follow: false } };
  return blogPostMetadata(post);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isBlogSlug(slug)) notFound();
  return <BlogArticlePage slug={slug} />;
}
