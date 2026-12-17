import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { getBlobPublicUrl } from "@/lib/blob-public-url";
import { newerByUpdatedAt, updatedAtOf } from "@/lib/blob-version";

// Un minuto es el mínimo que acepta Vercel Blob. Las lecturas del admin y de
// las páginas regeneradas no usan esa caché: piden el archivo con ?cache=0.
const JSON_CACHE_SECONDS = 60;

type RemoteJson = {
  data: unknown | null;
  etag: string | null;
};

type Remembered = {
  data: unknown;
  etag: string;
  updatedAt: number;
};

// Lo último que escribió esta instancia. Cubre el hueco en el que la CDN
// todavía sirve la copia anterior del mismo archivo.
const memory = new Map<string, Remembered>();

export class StaleBlobWriteError extends Error {
  readonly current: unknown;

  constructor(current: unknown) {
    super("stale");
    this.name = "StaleBlobWriteError";
    this.current = current;
  }
}

function isPreconditionFailed(error: unknown): boolean {
  return (
    error instanceof BlobPreconditionFailedError ||
    (error instanceof Error && error.name === "BlobPreconditionFailedError")
  );
}

function publicReadUrl(pathname: string): string {
  const base = getBlobPublicUrl(pathname);
  if (!base.startsWith("http")) {
    throw new Error(`Blob sin URL pública para ${pathname}`);
  }

  const url = new URL(base);
  // La URL pública se cachea en la CDN hasta un mes. Este parámetro pide
  // el archivo al origen, igual que hace el SDK en los blobs privados.
  url.searchParams.set("cache", "0");
  return url.toString();
}

async function streamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    chunks.push(value);
    total += value.byteLength;
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(merged);
}

async function readUrl(url: string): Promise<RemoteJson | "missing"> {
  const result = await get(url, {
    access: "public",
    useCache: false,
  });

  if (!result) return "missing";
  if (result.statusCode !== 200 || !result.stream) {
    throw new Error(`No se pudo leer ${url}`);
  }

  const text = await streamToString(result.stream);
  return {
    data: JSON.parse(text) as unknown,
    etag: result.blob.etag || null,
  };
}

async function readRemote(pathname: string): Promise<RemoteJson> {
  const fresh = await readUrl(publicReadUrl(pathname));
  if (fresh !== "missing") return fresh;

  // Si ?cache=0 no encuentra el archivo, se confirma con la URL pública.
  // Un 404 falso no puede interpretarse como galería vacía y reescribirla.
  const plain = getBlobPublicUrl(pathname);
  if (!plain.startsWith("http")) return { data: null, etag: null };
  const stored = await readUrl(plain);
  if (stored === "missing") return { data: null, etag: null };
  return stored;
}

function mergeRead(pathname: string, remote: RemoteJson): RemoteJson {
  const local = memory.get(pathname);
  if (!local) return remote;
  if (remote.data == null) return { data: local.data, etag: local.etag };

  const chosen = newerByUpdatedAt(local.data, remote.data, updatedAtOf);
  if (chosen === local.data) return { data: local.data, etag: local.etag };
  return remote;
}

async function readMerged(pathname: string): Promise<RemoteJson> {
  return mergeRead(pathname, await readRemote(pathname));
}

type FetchBlobJsonOptions = {
  fresh?: boolean;
  tag: string;
};

export async function fetchBlobJson(
  pathname: string,
  options: FetchBlobJsonOptions,
): Promise<unknown | null> {
  try {
    if (options.fresh) {
      return (await readMerged(pathname)).data;
    }

    const cached = unstable_cache(
      async () => (await readMerged(pathname)).data,
      ["blob-json-v2", pathname],
      { revalidate: 300, tags: [options.tag] },
    );
    return await cached();
  } catch (error) {
    console.error(`Error fetching blob ${pathname}:`, error);
    return memory.get(pathname)?.data ?? null;
  }
}

async function writeBlobJson(
  pathname: string,
  data: unknown,
  etag: string | null,
): Promise<void> {
  const result = await put(pathname, JSON.stringify(data), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: JSON_CACHE_SECONDS,
    ...(etag ? { ifMatch: etag } : {}),
  });

  memory.set(pathname, {
    data: structuredClone(data),
    etag: result.etag,
    updatedAt: updatedAtOf(data) || Date.now(),
  });
}

// Lee, modifica y guarda. Si otra escritura ganó la carrera, reintenta con
// la versión nueva en vez de pisarla. `parse` tiene que devolver una copia.
export async function mutateBlobJson<T>(
  pathname: string,
  fallback: T,
  parse: (data: unknown) => T,
  mutate: (current: T) => T,
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { data, etag } = await readMerged(pathname);
    const current = parse(data == null ? fallback : data);
    const next = mutate(current);

    try {
      await writeBlobJson(pathname, next, data == null ? null : etag);
      return next;
    } catch (error) {
      if (error instanceof StaleBlobWriteError) throw error;
      if (isPreconditionFailed(error)) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`No se pudo guardar ${pathname}`);
}
