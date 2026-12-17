import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { isGalleryCategory, type GalleryCategory } from "@/lib/categories";
import { isStaleVersion } from "@/lib/blob-version";
import {
  mutateGalleryLayout,
  StaleBlobWriteError,
} from "@/lib/gallery-layout";
import { imagesForCategory } from "@/lib/images";
import {
  MAX_HOME_IMAGES,
  parseCategoryLayout,
  parseGalleryLayout,
} from "@/lib/gallery-types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function belongsToCategory(pathname: string, category: string): boolean {
  return pathname === category || pathname.startsWith(`${category}/`);
}

export async function PUT(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  let category: GalleryCategory | null = null;

  try {
    const body: unknown = await request.json();
    if (!isRecord(body) || typeof body.category !== "string") {
      return NextResponse.json(
        { error: "Debes indicar la categoría" },
        { status: 400 }
      );
    }

    if (!isGalleryCategory(body.category)) {
      return NextResponse.json(
        { error: "Categoría no válida" },
        { status: 400 }
      );
    }

    const selected = body.category;
    category = selected;
    const clientVersion =
      typeof body.updatedAt === "number" && Number.isFinite(body.updatedAt)
        ? body.updatedAt
        : 0;
    const parsed = parseCategoryLayout(body);
    const order = parsed.order.filter((pathname) =>
      belongsToCategory(pathname, selected)
    );
    const home = parsed.home
      .filter(
        (pathname) =>
          belongsToCategory(pathname, selected) && order.includes(pathname)
      )
      .slice(0, MAX_HOME_IMAGES);
    const hero =
      parsed.hero &&
      belongsToCategory(parsed.hero, selected) &&
      order.includes(parsed.hero)
        ? parsed.hero
        : null;

    const saved = await mutateGalleryLayout((current) => {
      if (isStaleVersion(clientVersion, current.updatedAt)) {
        throw new StaleBlobWriteError(current);
      }

      const previousUrls = current[selected].urls;
      current[selected] = {
        order,
        hero,
        home,
        focalPoints: Object.fromEntries(
          Object.entries(parsed.focalPoints).filter(([pathname]) =>
            order.includes(pathname)
          )
        ),
        tags: Object.fromEntries(
          Object.entries(parsed.tags).filter(
            ([pathname, tags]) => order.includes(pathname) && tags.length > 0
          )
        ),
        urls: Object.fromEntries(
          order.flatMap((pathname) => {
            const url = parsed.urls[pathname] || previousUrls[pathname];
            return url ? [[pathname, url]] : [];
          })
        ),
      };
      return current;
    });

    return NextResponse.json({ ...saved[selected], updatedAt: saved.updatedAt });
  } catch (error) {
    if (error instanceof StaleBlobWriteError) {
      const current = parseGalleryLayout(error.current);
      return NextResponse.json(
        {
          error: "La galería cambió en otra acción. Ya se actualizó la lista.",
          images: category ? imagesForCategory(current, category) : [],
          updatedAt: current.updatedAt,
        },
        { status: 409 }
      );
    }
    console.error("Error saving gallery layout:", error);
    return NextResponse.json(
      { error: "No se pudo guardar el orden de las fotos" },
      { status: 500 }
    );
  }
}
