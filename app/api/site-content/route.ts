import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import {
  getSiteContent,
  mergeSiteContent,
  saveSiteContent,
} from "@/lib/site-content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const content = await getSiteContent({ fresh: true });
    return NextResponse.json(content, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Error reading site content:", error);
    return NextResponse.json(
      { error: "No se pudo leer el contenido del sitio" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const body: unknown = await request.json();
    const content = { ...mergeSiteContent(body), updatedAt: Date.now() };
    await saveSiteContent(content);
    return NextResponse.json(content);
  } catch (error) {
    console.error("Error saving site content:", error);
    return NextResponse.json(
      { error: "No se pudo guardar el contenido del sitio" },
      { status: 500 }
    );
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

// Cambia solo lo indicado (lo usa el modo edición con lápiz). Un valor null
// borra el cambio y vuelve al texto o la foto original.
function applyMap(target: Record<string, string>, patch: unknown) {
  if (!isRecord(patch)) return;
  for (const [key, value] of Object.entries(patch)) {
    if (key.length > 200) continue;
    if (value === null) delete target[key];
    else if (typeof value === "string" && value.length <= 5000) target[key] = value;
  }
}

export async function PATCH(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const body: unknown = await request.json();
    if (!isRecord(body)) {
      return NextResponse.json({ error: "Cambio no válido" }, { status: 400 });
    }
    const content = await getSiteContent({ fresh: true });
    applyMap(content.texts, body.texts);
    applyMap(content.photos, body.photos);
    if (isRecord(body.lists)) {
      for (const [key, list] of Object.entries(body.lists)) {
        if (key.length > 200) continue;
        if (list === null) delete content.lists[key];
        else if (Array.isArray(list)) {
          content.lists[key] = list.filter((item): item is string => typeof item === "string").slice(0, 60);
        }
      }
    }
    if (isRecord(body.contact)) {
      if (typeof body.contact.instagram === "string") content.contact.instagram = body.contact.instagram.trim();
      if (typeof body.contact.email === "string") content.contact.email = body.contact.email.trim();
    }
    if (isRecord(body.about) && typeof body.about.text === "string") {
      content.about.text = body.about.text;
    }
    content.updatedAt = Date.now();
    await saveSiteContent(content);
    return NextResponse.json(content);
  } catch (error) {
    console.error("Error patching site content:", error);
    return NextResponse.json(
      { error: "No se pudo guardar el cambio" },
      { status: 500 }
    );
  }
}
