import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { deleteBlogPost, getAdminPost, updateBlogPost } from "@/lib/blog";
import { isBlogSlug, type BlogDraftInput } from "@/lib/blog-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, context: RouteContext) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  const { slug } = await context.params;
  if (!isBlogSlug(slug)) {
    return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });
  }

  try {
    const post = await getAdminPost(slug);
    if (!post) return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });
    return NextResponse.json(post, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error reading blog post:", error);
    return NextResponse.json({ error: "No se pudo leer el artículo" }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  const { slug } = await context.params;
  if (!isBlogSlug(slug)) {
    return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });
  }

  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ error: "Artículo no válido" }, { status: 400 });
    }
    const post = await updateBlogPost(slug, body as BlogDraftInput);
    return NextResponse.json(post);
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo guardar el artículo";
    const status = message === "Artículo no encontrado" ? 404 : /obligatorio|válido|publicar/.test(message) ? 400 : 500;
    if (status === 500) console.error("Error saving blog post:", error);
    return NextResponse.json({ error: message }, { status });
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  const { slug } = await context.params;
  if (!isBlogSlug(slug)) {
    return NextResponse.json({ error: "Artículo no encontrado" }, { status: 404 });
  }

  try {
    await deleteBlogPost(slug);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo borrar el artículo";
    const status = message === "Artículo no encontrado" ? 404 : 500;
    if (status === 500) console.error("Error deleting blog post:", error);
    return NextResponse.json({ error: message }, { status });
  }
}
