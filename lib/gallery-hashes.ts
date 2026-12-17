export type HashEntry = {
  pathname: string;
  originalHash: string | null;
  blobHash: string;
};

export type GalleryHashes = {
  entries: HashEntry[];
  updatedAt: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function emptyGalleryHashes(): GalleryHashes {
  return { entries: [], updatedAt: 0 };
}

export function parseGalleryHashes(value: unknown): GalleryHashes {
  if (!isRecord(value) || !Array.isArray(value.entries)) {
    return emptyGalleryHashes();
  }

  const entries = value.entries.flatMap((item) => {
    if (!isRecord(item) || typeof item.pathname !== "string") {
      return [];
    }

    const originalHash =
      typeof item.originalHash === "string" ? item.originalHash : null;
    const blobHash = typeof item.blobHash === "string" ? item.blobHash : "";

    if (!blobHash && !originalHash) {
      return [];
    }

    return [
      {
        pathname: item.pathname,
        originalHash,
        blobHash,
      },
    ];
  });

  const updatedAt = value.updatedAt;
  return {
    entries,
    updatedAt: typeof updatedAt === "number" && Number.isFinite(updatedAt) ? updatedAt : 0,
  };
}

export function parseKnownHashes(value: unknown): string[] {
  if (!isRecord(value) || !Array.isArray(value.hashes)) {
    return [];
  }

  return value.hashes.filter((item): item is string => typeof item === "string");
}

export function allKnownHashes(store: GalleryHashes): string[] {
  const hashes = new Set<string>();
  for (const entry of store.entries) {
    if (entry.originalHash) {
      hashes.add(entry.originalHash);
    }
    if (entry.blobHash) {
      hashes.add(entry.blobHash);
    }
  }
  return [...hashes];
}

export function findDuplicateEntry(
  store: GalleryHashes,
  originalHash: string | null,
  blobHash: string | null
): HashEntry | null {
  return (
    store.entries.find((entry) => {
      if (originalHash && entry.originalHash === originalHash) {
        return true;
      }
      if (blobHash && entry.blobHash === blobHash) {
        return true;
      }
      if (originalHash && entry.blobHash === originalHash) {
        return true;
      }
      return false;
    }) ?? null
  );
}

function sameHash(left: string | null, right: string | null): boolean {
  return Boolean(left && right && left === right);
}

export function upsertHashEntry(
  store: GalleryHashes,
  entry: HashEntry
): GalleryHashes {
  const without = store.entries.filter((item) => {
    if (item.pathname === entry.pathname) return false;
    // Una foto borrada puede dejar el hash colgado. Al volver a subirla
    // se reemplaza esa ficha, no se acumula otra.
    if (sameHash(item.originalHash, entry.originalHash)) return false;
    if (sameHash(item.blobHash, entry.blobHash)) return false;
    if (sameHash(item.blobHash, entry.originalHash)) return false;
    if (sameHash(item.originalHash, entry.blobHash)) return false;
    return true;
  });
  return { ...store, entries: [...without, entry] };
}

export function removeHashEntry(
  store: GalleryHashes,
  pathname: string
): GalleryHashes {
  return {
    ...store,
    entries: store.entries.filter((item) => item.pathname !== pathname),
  };
}

// Un hash solo cuenta si la foto sigue en la galería. Si se borró y el
// registro del hash se quedó atrás, se puede volver a subir.
export function findLiveDuplicate(
  store: GalleryHashes,
  originalHash: string | null,
  blobHash: string | null,
  livePathnames: ReadonlySet<string>,
): HashEntry | null {
  const entry = findDuplicateEntry(store, originalHash, blobHash);
  if (!entry || !livePathnames.has(entry.pathname)) return null;
  return entry;
}

export function liveContentHashes(
  store: GalleryHashes,
  livePathnames: ReadonlySet<string>,
): string[] {
  return allKnownHashes({
    ...store,
    entries: store.entries.filter((entry) => livePathnames.has(entry.pathname)),
  });
}
