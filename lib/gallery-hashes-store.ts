import { mutateBlobJson } from "@/lib/blob-json";
import { fetchBlobJson } from "@/lib/blob-json";
import { createHash } from "crypto";
import {
  allLayoutPathnames,
  getGalleryLayout,
} from "@/lib/gallery-layout";
import {
  emptyGalleryHashes,
  findLiveDuplicate,
  liveContentHashes,
  parseGalleryHashes,
  removeHashEntry,
  upsertHashEntry,
  type GalleryHashes,
  type HashEntry,
} from "@/lib/gallery-hashes";

export const GALLERY_HASHES_PATH = "gallery-hashes.json";
const HASHES_TAG = "gallery-hashes";

export function sha256Buffer(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export async function getGalleryHashes(options?: {
  fresh?: boolean;
}): Promise<GalleryHashes> {
  const data = await fetchBlobJson(GALLERY_HASHES_PATH, {
    fresh: options?.fresh ?? true,
    tag: HASHES_TAG,
  });

  if (data == null) {
    return emptyGalleryHashes();
  }

  return parseGalleryHashes(data);
}

async function mutateHashes(
  mutator: (store: GalleryHashes) => GalleryHashes,
): Promise<GalleryHashes> {
  return mutateBlobJson(
    GALLERY_HASHES_PATH,
    emptyGalleryHashes(),
    parseGalleryHashes,
    (current) => {
      const next = mutator(current);
      next.updatedAt = Date.now();
      return next;
    },
  );
}

export async function listKnownContentHashes(): Promise<string[]> {
  const [store, layout] = await Promise.all([
    getGalleryHashes(),
    getGalleryLayout({ fresh: true }),
  ]);
  return liveContentHashes(store, allLayoutPathnames(layout));
}

export async function findContentDuplicate(
  originalHash: string | null,
  blobHash: string | null,
): Promise<HashEntry | null> {
  const [store, layout] = await Promise.all([
    getGalleryHashes(),
    getGalleryLayout({ fresh: true }),
  ]);
  return findLiveDuplicate(
    store,
    originalHash,
    blobHash,
    allLayoutPathnames(layout),
  );
}

export async function registerImageHashes(entry: HashEntry): Promise<void> {
  await mutateHashes((store) => upsertHashEntry(store, entry));
}

export async function unregisterImageHashes(pathname: string): Promise<void> {
  await mutateHashes((store) => removeHashEntry(store, pathname));
}
