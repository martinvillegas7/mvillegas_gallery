import { del, BlobNotFoundError } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { isDeletableImagePath } from "@/lib/image-paths";
import { isGalleryCategory } from "@/lib/categories";
import { removeImageFromLayout } from "@/lib/gallery-layout";
import { unregisterImageHashes } from "@/lib/gallery-hashes-store";
import { imagesForCategory } from "@/lib/images";

export const runtime = "nodejs";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function pathnameFromUrl(url: string): string {
  try {
    return decodeURIComponent(new URL(url).pathname.replace(/^\//, ""));
  } catch {
    return "";
  }
}

// Quitar el archivo es lo de menos: si ya no está, la foto igual tiene que
// desaparecer de la galería. Un fallo al borrar el binario no la revive.
async function deleteBlobQuietly(target: string) {
  if (!target) return;
  try {
    await del(target);
  } catch (error) {
    if (error instanceof BlobNotFoundError) return;
    const message = error instanceof Error ? error.message : "";
    if (/not found|does not exist|404/i.test(message)) return;
    console.error("Blob delete failed:", error);
  }
}

export async function DELETE(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const body: unknown = await request.json();
    if (!isRecord(body) || typeof body.url !== "string" || !body.url.trim()) {
      return NextResponse.json(
        { error: "Debes indicar la URL de la imagen a eliminar" },
        { status: 400 }
      );
    }

    const url = body.url.trim();
    const pathname = (
      typeof body.pathname === "string" && body.pathname.trim()
        ? body.pathname.trim()
        : pathnameFromUrl(url)
    );

    if (pathname && !isDeletableImagePath(pathname)) {
      return NextResponse.json(
        { error: "Solo se pueden eliminar fotos de las categorías de la galería" },
        { status: 400 }
      );
    }

    const [category] = pathname.split("/");
    if (!pathname || !isGalleryCategory(category)) {
      await deleteBlobQuietly(url);
      return NextResponse.json({ ok: true });
    }

    let layout;
    try {
      layout = await removeImageFromLayout(category, pathname);
    } catch (error) {
      console.error("Could not remove image from layout:", error);
      return NextResponse.json(
        { error: "No se pudo quitar la foto de la galería. Inténtalo otra vez." },
        { status: 500 }
      );
    }

    try {
      await unregisterImageHashes(pathname);
    } catch (error) {
      console.error("Image removed but hashes could not be updated:", error);
    }

    await deleteBlobQuietly(url);
    if (pathname !== url) await deleteBlobQuietly(pathname);

    return NextResponse.json({
      ok: true,
      images: imagesForCategory(layout, category),
      updatedAt: layout.updatedAt,
    });
  } catch (error) {
    console.error("Error deleting image from Blob:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar la imagen. Inténtalo otra vez." },
      { status: 500 }
    );
  }
}
