import { get, put } from "@vercel/blob";
import { unstable_cache } from "next/cache";
import { getBlobPublicUrl } from "@/lib/blob-public-url";
import { newerByUpdatedAt, updatedAtOf } from "@/lib/blob-version";

// Un minuto es el mínimo que acepta Vercel Blob. La CDN pública no admite
// el bypass de los blobs privados: si la URL lleva ese parámetro, responde
// 400 y la galería se queda vacía. El SDK instalado solo lo añade cuando
// access es "private" (useCache === false && access === "private").
const JSON_CACHE_SECONDS = 60;

type RemoteJson = {
  data: unknown | null;
  etag: string | null;
};

type ReadAttempt = RemoteJson | "missing";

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

// Las pruebas sustituyen estos métodos. Producción llama al SDK y a fetch.
export const blobJsonClient = {
  get,
  put,
  fetch(url: string, init?: RequestInit): Promise<Response> {
    return fetch(url, init);
  },
};

async function streamToString(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      chunks.push(value);
      total += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder().decode(merged);
}

function parseJson(text: string, pathname: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new Error(`JSON inválido en ${pathname}`);
  }
}

// get() con un pathname arma la URL pública limpia. No se le pasa una URL
// con query: en un blob público la CDN rechaza el bypass con 400.
async function readWithSdk(pathname: string): Promise<ReadAttempt> {
  const result = await blobJsonClient.get(pathname, { access: "public" });
  if (!result) return "missing";
  if (result.statusCode !== 200 || !result.stream) {
    throw new Error(`No se pudo leer ${pathname}`);
  }

  const text = await streamToString(result.stream);
  return {
    data: parseJson(text, pathname),
    etag: result.blob.etag || null,
  };
}

// Respaldo. fetch() de la URL pública, sin credenciales y sin query.
async function readWithFetch(pathname: string): Promise<ReadAttempt> {
  const url = getBlobPublicUrl(pathname);
  if (!url.startsWith("http")) {
    throw new Error(`Blob sin URL pública para ${pathname}`);
  }

  const response = await blobJsonClient.fetch(url, { cache: "no-store" });
  if (response.status === 404) return "missing";
  if (!response.ok) {
    throw new Error(`No se pudo leer ${pathname}: ${response.status} ${response.statusText}`);
  }

  return {
    data: parseJson(await response.text(), pathname),
    etag: response.headers.get("etag"),
  };
}

async function readRemote(pathname: string): Promise<RemoteJson> {
  try {
    const fresh = await readWithSdk(pathname);
    if (fresh !== "missing") return fresh;
  } catch (error) {
    // Un 400 (u otro fallo) no puede vaciar la galería: la URL pública
    // sigue teniendo el JSON.
    console.warn(`Lectura del blob ${pathname} por el SDK falló; se usa la URL pública.`, error);
    const stored = await readWithFetch(pathname);
    if (stored === "missing") return { data: null, etag: null };
    return stored;
  }

  // Si el SDK no encuentra el archivo, se confirma con la URL pública.
  // Un 404 falso no puede interpretarse como galería vacía y reescribirla.
  const stored = await readWithFetch(pathname);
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
      ["blob-json-v3", pathname],
      { revalidate: 300, tags: [options.tag] },
    );
    return await cached();
  } catch (error) {
    console.error(`Error fetching blob ${pathname}:`, error);
    return memory.get(pathname)?.data ?? null;
  }
}

// Escrituras del mismo archivo en esta instancia, una detrás de otra.
// Dos subidas que se cruzan leen el JSON que acaba de guardar la anterior.
const pendingWrites = new Map<string, Promise<void>>();

function afterPendingWrite<T>(pathname: string, task: () => Promise<T>): Promise<T> {
  const previous = pendingWrites.get(pathname) ?? Promise.resolve();
  const run = previous.then(task);
  const settled: Promise<void> = run.then(
    () => undefined,
    () => undefined,
  );
  pendingWrites.set(pathname, settled);
  void settled.then(() => {
    if (pendingWrites.get(pathname) === settled) pendingWrites.delete(pathname);
  });
  return run;
}

// get() y fetch() de un blob público leen la CDN. El ETag de esa respuesta
// no es el del origen: put() lo manda en x-if-match y el API responde
// "Precondition failed: ETag mismatch" en cada guardado. La CDN puede
// seguir sirviendo ese mismo etag hasta 60 s (el mínimo de
// cacheControlMaxAge), así que un reintento con esa condición vuelve a fallar.
// Un solo fotógrafo escribe: se pisa el archivo con allowOverwrite y esta
// instancia recuerda lo último que escribió.
async function writeBlobJson(pathname: string, data: unknown): Promise<void> {
  const result = await blobJsonClient.put(pathname, JSON.stringify(data), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
    cacheControlMaxAge: JSON_CACHE_SECONDS,
  });

  memory.set(pathname, {
    data: structuredClone(data),
    etag: result.etag,
    updatedAt: updatedAtOf(data) || Date.now(),
  });
}

// Lee, modifica y guarda. `parse` tiene que devolver una copia: la lectura
// puede ser la copia en memoria y no debe mutarse al armar el siguiente JSON.
export async function mutateBlobJson<T>(
  pathname: string,
  fallback: T,
  parse: (data: unknown) => T,
  mutate: (current: T) => T,
): Promise<T> {
  return afterPendingWrite(pathname, async () => {
    const { data } = await readMerged(pathname);
    const current = parse(data == null ? fallback : data);
    const next = mutate(current);
    await writeBlobJson(pathname, next);
    return next;
  });
}
