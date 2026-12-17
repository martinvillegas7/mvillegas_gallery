import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, it, mock } from "node:test";
import { BlobPreconditionFailedError, type GetBlobResult } from "@vercel/blob";
import {
  blobJsonClient,
  fetchBlobJson,
  mutateBlobJson,
  StaleBlobWriteError,
} from "@/lib/blob-json";
import { getGalleryLayout } from "@/lib/gallery-layout";
import { imagesForCategory } from "@/lib/images";
import { getSiteContent } from "@/lib/site-content";

const SDK_GET = readFileSync(
  new URL("../node_modules/@vercel/blob/dist/index.js", import.meta.url),
  "utf8",
);
const SOURCE = readFileSync(new URL("../lib/blob-json.ts", import.meta.url), "utf8");

const ENV_KEYS = ["BLOB_STORE_ID", "BLOB_PUBLIC_BASE_URL", "BLOB_READ_WRITE_TOKEN"] as const;
const savedEnv = new Map<string, string | undefined>();

const BLOB_400 = "Vercel Blob: Failed to fetch blob: 400 Bad Request";

type GetArgs = Parameters<typeof blobJsonClient.get>;
type PutArgs = Parameters<typeof blobJsonClient.put>;

type Handlers = {
  get: (...args: GetArgs) => Promise<GetBlobResult | null>;
  fetch: (url: string, init?: RequestInit) => Promise<Response>;
  put: (...args: PutArgs) => Promise<Awaited<ReturnType<typeof blobJsonClient.put>>>;
};

function jsonBlob(data: unknown, etag: string): GetBlobResult {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return {
    statusCode: 200,
    stream: new ReadableStream({
      start(controller) {
        controller.enqueue(bytes);
        controller.close();
      },
    }),
    headers: new Headers(),
    blob: {
      url: "https://teststore.public.blob.vercel-storage.com/file.json",
      downloadUrl: "https://teststore.public.blob.vercel-storage.com/file.json?download=1",
      pathname: "file.json",
      contentType: "application/json",
      contentDisposition: "",
      cacheControl: "public, max-age=60",
      size: bytes.byteLength,
      uploadedAt: new Date(0),
      etag,
    },
  };
}

function jsonResponse(data: unknown, status = 200, etag = '"public-etag"'): Response {
  const headers = new Headers();
  if (etag) headers.set("etag", etag);
  return new Response(status === 200 ? JSON.stringify(data) : "cache bypass is only available for private stores", {
    status,
    statusText: status === 400 ? "Bad Request" : status === 404 ? "Not Found" : "OK",
    headers,
  });
}

function putResult(pathname: string, etag = '"written"') {
  return {
    url: `https://teststore.public.blob.vercel-storage.com/${pathname}`,
    downloadUrl: `https://teststore.public.blob.vercel-storage.com/${pathname}?download=1`,
    pathname,
    contentType: "application/json",
    contentDisposition: "inline",
    etag,
  };
}

const layout = {
  updatedAt: 5,
  eventos: {
    order: ["eventos/a.jpg"],
    urls: { "eventos/a.jpg": "https://cdn.example/a.jpg" },
  },
};

describe("lectura de blobs públicos", { concurrency: false }, () => {
  const gets: GetArgs[] = [];
  const fetches: string[] = [];
  const puts: Array<{ pathname: string; body: string; options: PutArgs[2] }> = [];
  let handlers: Handlers;
  let warnings: unknown[][];
  let errors: unknown[][];
  let restoreConsole: () => void;

  beforeEach(() => {
    gets.length = 0;
    fetches.length = 0;
    puts.length = 0;
    warnings = [];
    errors = [];
    for (const key of ENV_KEYS) savedEnv.set(key, process.env[key]);
    process.env.BLOB_STORE_ID = "teststore";
    delete process.env.BLOB_PUBLIC_BASE_URL;
    delete process.env.BLOB_READ_WRITE_TOKEN;

    handlers = {
      async get(...args) {
        gets.push(args);
        throw new Error(BLOB_400);
      },
      async fetch(url) {
        fetches.push(url);
        return jsonResponse(layout);
      },
      async put(pathname, body, options) {
        puts.push({ pathname, body: String(body), options });
        return putResult(pathname);
      },
    };

    mock.method(blobJsonClient, "get", (...args: GetArgs) => handlers.get(...args));
    mock.method(blobJsonClient, "fetch", (url: string, init?: RequestInit) => handlers.fetch(url, init));
    mock.method(blobJsonClient, "put", (...args: PutArgs) => handlers.put(...args));

    const warn = console.warn;
    const error = console.error;
    console.warn = (...args: unknown[]) => {
      warnings.push(args);
    };
    console.error = (...args: unknown[]) => {
      errors.push(args);
    };
    restoreConsole = () => {
      console.warn = warn;
      console.error = error;
    };
  });

  afterEach(() => {
    restoreConsole?.();
    mock.restoreAll();
    for (const key of ENV_KEYS) {
      const value = savedEnv.get(key);
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  it("el SDK solo añade el bypass de caché en blobs privados", () => {
    assert.match(SDK_GET, /useCache === false && access === "private"/);
    assert.match(SDK_GET, /Failed to fetch blob:/);
    assert.doesNotMatch(SOURCE, /searchParams\.set\(\s*["']cache["']/);
    assert.doesNotMatch(SOURCE, /useCache\s*:/);
    assert.doesNotMatch(SOURCE, /cache=0/);
    assert.doesNotMatch(SOURCE, /\blist\s*\(/);
  });

  it("si get responde 400, la galería sale de la URL pública", async () => {
    const images = imagesForCategory(await getGalleryLayout({ fresh: true }), "eventos");

    assert.equal(images.length, 1);
    assert.equal(images[0]?.url, "https://cdn.example/a.jpg");
    assert.equal(images[0]?.pathname, "eventos/a.jpg");
    assert.deepEqual(gets[0], ["gallery-layout.json", { access: "public" }]);
    assert.equal(fetches[0], "https://teststore.public.blob.vercel-storage.com/gallery-layout.json");
    assert.equal(fetches[0]?.includes("?"), false);
    assert.equal(errors.length, 0);
    assert.match(String(warnings[0]?.[0]), /gallery-layout\.json/);
  });

  it("si get responde 400, el contenido del sitio también se lee por fetch", async () => {
    handlers.fetch = async (url) => {
      fetches.push(url);
      return jsonResponse({
        updatedAt: 8,
        hero: { title: "Título guardado" },
      });
    };

    const content = await getSiteContent({ fresh: true });
    assert.equal(content.updatedAt, 8);
    assert.equal(content.hero.title, "Título guardado");
    assert.equal(
      fetches[0],
      "https://teststore.public.blob.vercel-storage.com/site-content.json",
    );
    assert.equal(errors.length, 0);
  });

  it("un get correcto no vuelve a descargar la URL pública", async () => {
    handlers.get = async (...args) => {
      gets.push(args);
      return jsonBlob(layout, '"sdk-etag"');
    };

    const data = await fetchBlobJson("gallery-layout.json", { fresh: true, tag: "gallery" });
    assert.equal(fetches.length, 0);
    assert.equal((data as { updatedAt: number }).updatedAt, 5);
    assert.equal(warnings.length, 0);
  });

  it("un 404 del SDK se confirma en la URL pública antes de vaciar la galería", async () => {
    handlers.get = async (...args) => {
      gets.push(args);
      return null;
    };

    const data = await fetchBlobJson("gallery-layout.json", { fresh: true, tag: "gallery" });
    assert.equal((data as { updatedAt: number }).updatedAt, 5);
    assert.equal(fetches.length, 1);
    assert.equal(warnings.length, 0);
  });

  it("si las dos lecturas dicen que no existe, el resultado es null y no lanza", async () => {
    handlers.get = async () => null;
    handlers.fetch = async (url) => {
      fetches.push(url);
      return jsonResponse(null, 404, "");
    };

    const data = await fetchBlobJson("gallery-hashes.json", { fresh: true, tag: "gallery-hashes" });
    assert.equal(data, null);
    assert.equal(errors.length, 0);
  });

  it("si el SDK y la URL pública fallan, la página recibe null y no lanza", async () => {
    handlers.fetch = async () => {
      throw new Error("red caída");
    };

    const data = await fetchBlobJson("gallery-layout.json", { fresh: true, tag: "gallery" });
    assert.equal(data, null);
    assert.equal(errors.length, 1);
    assert.match(String(errors[0]?.[0]), /gallery-layout\.json/);
  });

  it("guarda con ifMatch del etag público cuando el SDK respondió 400", async () => {
    handlers.fetch = async (url) => {
      fetches.push(url);
      return jsonResponse({ updatedAt: 3, name: "remote" }, 200, '"etag-publico"');
    };

    const saved = await mutateBlobJson(
      "admin-write.json",
      { updatedAt: 0, name: "vacio" },
      (data) => ({ ...(data as { updatedAt: number; name: string }) }),
      (current) => ({ ...current, name: "nueva", updatedAt: 4 }),
    );

    assert.equal(saved.name, "nueva");
    assert.equal(puts.length, 1);
    assert.equal(puts[0]?.options.access, "public");
    assert.equal(puts[0]?.options.allowOverwrite, true);
    assert.equal(puts[0]?.options.addRandomSuffix, false);
    assert.equal(puts[0]?.options.cacheControlMaxAge, 60);
    assert.equal(puts[0]?.options.contentType, "application/json");
    assert.equal(puts[0]?.options.ifMatch, '"etag-publico"');
    assert.equal(errors.length, 0);
  });

  it("reintenta el guardado cuando el etag ya no coincide", async () => {
    let reads = 0;
    handlers.get = async () => {
      reads += 1;
      return jsonBlob({ updatedAt: reads, value: reads }, `"etag-${reads}"`);
    };
    let attempts = 0;
    handlers.put = async (pathname, body, options) => {
      attempts += 1;
      puts.push({ pathname, body: String(body), options });
      if (attempts === 1) throw new BlobPreconditionFailedError();
      return putResult(pathname, '"etag-2"');
    };

    const saved = await mutateBlobJson(
      "retry.json",
      { updatedAt: 0, value: 0 },
      (data) => ({ ...(data as { updatedAt: number; value: number }) }),
      (current) => ({ ...current, value: current.value + 10 }),
    );

    assert.equal(saved.updatedAt, 2);
    assert.equal(saved.value, 12);
    assert.deepEqual(
      puts.map((entry) => entry.options.ifMatch),
      ['"etag-1"', '"etag-2"'],
    );
  });

  it("no reintenta un guardado marcado como viejo", async () => {
    handlers.get = async () => jsonBlob({ updatedAt: 9, name: "actual" }, '"e"');

    await assert.rejects(
      () =>
        mutateBlobJson(
          "stale.json",
          { updatedAt: 0 },
          (data) => ({ ...(data as { updatedAt: number }) }),
          () => {
            throw new StaleBlobWriteError({ updatedAt: 9 });
          },
        ),
      (error: unknown) => error instanceof StaleBlobWriteError,
    );
    assert.equal(puts.length, 0);
  });

  it("la copia recién escrita gana a una lectura vieja de la URL pública", async () => {
    handlers.get = async () => jsonBlob({ updatedAt: 1, name: "antes" }, '"e1"');
    await mutateBlobJson(
      "memory.json",
      { updatedAt: 0, name: "vacio" },
      (data) => ({ ...(data as { updatedAt: number; name: string }) }),
      (current) => ({ ...current, name: "recien", updatedAt: 50 }),
    );

    handlers.get = async () => {
      throw new Error(BLOB_400);
    };
    handlers.fetch = async (url) => {
      fetches.push(url);
      return jsonResponse({ updatedAt: 10, name: "cdn" }, 200, '"viejo"');
    };

    const fresh = await fetchBlobJson("memory.json", { fresh: true, tag: "gallery" });
    assert.deepEqual(fresh, { updatedAt: 50, name: "recien" });

    handlers.fetch = async () => jsonResponse({ updatedAt: 80, name: "mas-nuevo" }, 200, '"nuevo"');
    const newer = await fetchBlobJson("memory.json", { fresh: true, tag: "gallery" });
    assert.deepEqual(newer, { updatedAt: 80, name: "mas-nuevo" });
  });
});
