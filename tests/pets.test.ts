import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { petsJsonLd } from "@/lib/json-ld";
import { dedupePetPhotos, isPetPhoto, listPetPhotos } from "@/lib/pets";
import { getDictionary } from "@/lib/i18n";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";
import type { GalleryImage } from "@/lib/gallery-types";

function photo(pathname: string, alt = pathname): GalleryImage {
  return {
    id: 1,
    src: `https://example.public.blob.vercel-storage.com/${pathname}`,
    url: `https://example.public.blob.vercel-storage.com/${pathname}`,
    pathname,
    alt,
    isHero: false,
    isHome: false,
    homeIndex: null,
    focalPoint: { x: 50, y: 50 },
    tags: [],
  };
}

describe("página de mascotas", () => {
  it("elige fotos de perros que ya están en la galería", () => {
    const dog = photo("eventos/1-perro-sombrero-sin-recorte-1.jpg");
    const guest = photo("eventos/dsc6470-1.jpg", "Invitada");
    assert.equal(isPetPhoto(dog), true);
    assert.equal(isPetPhoto(guest), false);

    const galleries = {
      naturaleza: [],
      retratos: [],
      eventos: [guest, dog, photo("eventos/dsc07695-1.jpg")],
      viajes: [],
    };
    const selected = listPetPhotos(galleries, {
      lists: { "portfolio-mascotas": [dog.pathname] },
    });
    assert.deepEqual(
      selected.map((image) => image.pathname),
      [dog.pathname, "eventos/dsc07695-1.jpg"],
    );
  });

  it("quita fotos repetidas por URL o hash", () => {
    const first = photo("eventos/1-perro-sombrero-sin-recorte-1.jpg");
    const sameUrl = { ...photo("eventos/copia-1.jpg"), src: first.src, url: first.url };
    const sameHash = photo("eventos/2-perro-corona-1.jpg");
    const unique = dedupePetPhotos([first, sameUrl, sameHash], [
      { pathname: first.pathname, blobHash: "aaa", originalHash: "bbb" },
      { pathname: sameHash.pathname, blobHash: "ccc", originalHash: "bbb" },
    ]);
    assert.deepEqual(
      unique.map((image) => image.pathname),
      [first.pathname],
    );
  });

  it("muestra el encabezado de fotógrafo de mascotas en cada idioma", () => {
    assert.equal(getDictionary("es").pets.heading, "Fotógrafo de mascotas en Medellín");
    assert.equal(getDictionary("en").pets.heading, "Pet photographer in Medellín");
    assert.equal(getDictionary("fr").pets.heading, "Photographe d'animaux de compagnie à Medellín");
  });

  it("publica Service, ProfessionalService y BreadcrumbList", () => {
    const data = petsJsonLd("es", [photo("eventos/2-perro-corona-1.jpg")], DEFAULT_SITE_CONTENT);
    const graph = data["@graph"] as { "@type": string | string[] }[];
    const types = graph.flatMap((node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]));
    assert.ok(types.includes("Service"));
    assert.ok(types.includes("ProfessionalService"));
    assert.ok(types.includes("BreadcrumbList"));
  });

  it("deja los artículos nuevos como borradores fuera del blog publicado", () => {
    const files = readdirSync(new URL("../content/blog-drafts/", import.meta.url)).filter((name) => name.endsWith(".md"));
    assert.equal(files.length, 3);
    const blogSource = readFileSync(new URL("../lib/blog.ts", import.meta.url), "utf8");
    assert.doesNotMatch(blogSource, /blog-drafts/);
    for (const file of files) {
      const text = readFileSync(new URL(`../content/blog-drafts/${file}`, import.meta.url), "utf8");
      assert.match(text, /^---\n/);
      assert.match(text, /\nstatus: borrador\n/);
      assert.match(text, /\]\(\/(mascotas|eventos|retratos)\)/);
      assert.match(text, /\]\(\/contacto\)/);
      if (file.includes("perro")) {
        assert.match(text, /se mantiene con correa/);
        assert.doesNotMatch(text, /correa se afloja|soltar la correa|sin correa/);
      }
      if (file.includes("evento")) {
        assert.match(text, /## Pago y cancelación/);
        assert.match(text, /anticipo/);
      }
      const body = text.replace(/^---[\s\S]*?---\n/, "");
      const words = body.trim().split(/\s+/).filter(Boolean).length;
      assert.ok(words >= 700 && words <= 1100, `${file} tiene ${words} palabras`);
    }
  });
});
