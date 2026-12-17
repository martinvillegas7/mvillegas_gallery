import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isStaleVersion, newerByUpdatedAt, updatedAtOf } from "@/lib/blob-version";
import {
  emptyGalleryHashes,
  findLiveDuplicate,
  liveContentHashes,
  parseGalleryHashes,
  upsertHashEntry,
} from "@/lib/gallery-hashes";
import {
  appendPathToLayout,
  emptyCategoryLayout,
  emptyGalleryLayout,
  parseGalleryLayout,
  parseImagesPayload,
  removePathFromLayout,
} from "@/lib/gallery-types";

describe("versiones del JSON", () => {
  it("prefiere la copia local si es más nueva que la de la red", () => {
    const local = { updatedAt: 20, name: "local" };
    const remote = { updatedAt: 10, name: "remote" };
    assert.equal(newerByUpdatedAt(local, remote, updatedAtOf), local);
    assert.equal(newerByUpdatedAt(remote, local, updatedAtOf), local);
    assert.equal(newerByUpdatedAt(null, remote, updatedAtOf), remote);
    assert.equal(newerByUpdatedAt(local, null, updatedAtOf), local);
  });

  it("marca como viejo solo un guardado anterior al del servidor", () => {
    assert.equal(isStaleVersion(4, 5), true);
    assert.equal(isStaleVersion(5, 5), false);
    assert.equal(isStaleVersion(6, 5), false);
  });
});

describe("galería", () => {
  it("conserva updatedAt al leer el manifiesto", () => {
    const layout = parseGalleryLayout({
      updatedAt: 42,
      eventos: { order: ["eventos/a.jpg"], urls: { "eventos/a.jpg": "https://cdn/a.jpg" } },
    });
    assert.equal(layout.updatedAt, 42);
    assert.deepEqual(layout.eventos.order, ["eventos/a.jpg"]);
  });

  it("añade y quita una foto sin dejarla en el orden", () => {
    const added = appendPathToLayout(emptyCategoryLayout(), "eventos/nueva.jpg", "https://cdn/nueva.jpg");
    assert.deepEqual(added.order, ["eventos/nueva.jpg"]);
    assert.equal(added.urls["eventos/nueva.jpg"], "https://cdn/nueva.jpg");
    const removed = removePathFromLayout(added, "eventos/nueva.jpg");
    assert.deepEqual(removed.order, []);
    assert.equal(removed.urls["eventos/nueva.jpg"], undefined);
  });

  it("lee la lista que devuelve subir o borrar", () => {
    const payload = parseImagesPayload({
      updatedAt: 7,
      images: [{ src: "https://cdn/a.jpg", url: "https://cdn/a.jpg", pathname: "eventos/a.jpg", alt: "A" }],
    });
    assert.equal(payload.updatedAt, 7);
    assert.equal(payload.images[0]?.pathname, "eventos/a.jpg");
  });
});

describe("hashes de fotos", () => {
  it("no trata como duplicada una foto que ya no está en la galería", () => {
    const store = parseGalleryHashes({
      updatedAt: 3,
      entries: [{ pathname: "eventos/vieja.jpg", originalHash: "abc", blobHash: "def" }],
    });
    assert.equal(store.updatedAt, 3);
    assert.equal(findLiveDuplicate(store, "abc", "zzz", new Set(["eventos/otra.jpg"])), null);
    assert.equal(findLiveDuplicate(store, "abc", null, new Set(["eventos/vieja.jpg"]))?.pathname, "eventos/vieja.jpg");
    assert.deepEqual(liveContentHashes(store, new Set()), []);
    assert.deepEqual(liveContentHashes(store, new Set(["eventos/vieja.jpg"])).sort(), ["abc", "def"]);
  });

  it("reemplaza el hash colgado cuando la foto se vuelve a subir", () => {
    const store = upsertHashEntry(emptyGalleryHashes(), {
      pathname: "eventos/vieja.jpg",
      originalHash: "abc",
      blobHash: "def",
    });
    const next = upsertHashEntry(store, {
      pathname: "eventos/nueva.jpg",
      originalHash: "abc",
      blobHash: "ghi",
    });
    assert.deepEqual(
      next.entries.map((entry) => entry.pathname),
      ["eventos/nueva.jpg"],
    );
  });
});

describe("manifiesto vacío", () => {
  it("empieza en la versión 0", () => {
    assert.equal(emptyGalleryLayout().updatedAt, 0);
    assert.equal(emptyGalleryHashes().updatedAt, 0);
  });
});
