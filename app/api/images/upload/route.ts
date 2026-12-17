import { del, put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, unauthorizedResponse } from "@/lib/auth";
import { isGalleryCategory } from "@/lib/categories";
import { slugifyFilename } from "@/lib/slugify";
import { appendImageToLayout } from "@/lib/gallery-layout";
import { isSha256Hex } from "@/lib/file-hash";
import {
  findContentDuplicate,
  registerImageHashes,
  sha256Buffer,
} from "@/lib/gallery-hashes-store";
import { imagesForCategory } from "@/lib/images";
import { MAX_UPLOAD_BYTES } from "@/lib/image-paths";

export const runtime = "nodejs";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

export async function POST(request: NextRequest) {
  if (!requireAdmin(request)) {
    return unauthorizedResponse();
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const categoryValue = formData.get("category");
    const originalNameValue = formData.get("originalName");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No se recibió ningún archivo" },
        { status: 400 }
      );
    }

    if (typeof categoryValue !== "string" || !isGalleryCategory(categoryValue)) {
      return NextResponse.json(
        { error: "Categoría no válida" },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        {
          error:
            "El archivo supera 1.5 MB. Comprueba que la compresión del navegador se haya aplicado e inténtalo otra vez.",
        },
        { status: 413 }
      );
    }

    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Formato no permitido. Usa JPEG, PNG o WebP." },
        { status: 400 }
      );
    }

    const originalName =
      typeof originalNameValue === "string" && originalNameValue.trim()
        ? originalNameValue
        : file.name;

    const originalHashValue = formData.get("originalHash");
    const originalHash =
      typeof originalHashValue === "string" && isSha256Hex(originalHashValue)
        ? originalHashValue
        : null;

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    const blobHash = sha256Buffer(fileBuffer);

    const duplicate = await findContentDuplicate(originalHash, blobHash);
    if (duplicate) {
      return NextResponse.json(
        {
          error: "Esta foto ya está en la galería y no se ha vuelto a subir.",
          duplicate: true,
          pathname: duplicate.pathname,
        },
        { status: 409 }
      );
    }

    const slug = slugifyFilename(originalName);
    const pathname = `${categoryValue}/${slug}-${Date.now()}.jpg`;

    const blob = await put(pathname, fileBuffer, {
      access: "public",
      addRandomSuffix: false,
      contentType: "image/jpeg",
    });

    let layout;
    try {
      layout = await appendImageToLayout(categoryValue, blob.pathname, blob.url);
    } catch (error) {
      console.error("Image uploaded but layout could not be updated:", error);
      await del(blob.url).catch((deleteError: unknown) => {
        console.error("Could not roll back the uploaded blob:", deleteError);
      });
      return NextResponse.json(
        {
          error:
            "No se pudo guardar la foto en la galería. No se ha publicado. Inténtalo otra vez.",
        },
        { status: 500 }
      );
    }

    try {
      await registerImageHashes({
        pathname: blob.pathname,
        originalHash,
        blobHash,
      });
    } catch (error) {
      console.error("Image saved but hashes could not be updated:", error);
    }

    return NextResponse.json({
      url: blob.url,
      pathname: blob.pathname,
      images: imagesForCategory(layout, categoryValue),
      updatedAt: layout.updatedAt,
    });
  } catch (error) {
    console.error("Error uploading image to Blob:", error);
    return NextResponse.json(
      { error: "No se pudo subir la imagen. Inténtalo otra vez." },
      { status: 500 }
    );
  }
}
