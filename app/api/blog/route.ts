import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { createBlogPost, getBlogStore } from "@/lib/blog";
import type { BlogDraftInput } from "@/lib/blog-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function GET(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const store = await getBlogStore({ fresh: true });
    return NextResponse.json(store, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error reading blog posts:", error);
    return NextResponse.json({ error: "No se pudieron leer los artículos" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ error: "Artículo no válido" }, { status: 400 });
    }
    const post = await createBlogPost(body as BlogDraftInput);
    return NextResponse.json(post, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear el artículo";
    const status = /obligatorio|válido|publicar|encontrado/.test(message) ? 400 : 500;
    if (status === 500) console.error("Error creating blog post:", error);
    return NextResponse.json({ error: message }, { status });
  }
}
