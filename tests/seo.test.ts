import assert from "node:assert/strict";
import { describe, it } from "node:test";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET as llmsTxt } from "@/app/llms.txt/route";
import { pageMetadata, rootMetadata } from "@/lib/site-metadata";
import { photoAlt } from "@/lib/optimized-image";
import { photoDescription } from "@/lib/photo-descriptions";
import { getDictionary } from "@/lib/i18n";

describe("SEO técnico", () => {
  it("publica metadataBase, canonical y tarjetas por página", () => {
    const root = rootMetadata("es");
    assert.equal(String(root.metadataBase), "https://mvillegas-gallery.vercel.app/");
    const page = pageMetadata("es", "naturaleza", "Naturaleza", "Fauna");
    assert.equal(page.alternates?.canonical, "/naturaleza");
    assert.equal(page.twitter && "title" in page.twitter ? page.twitter.title : null, "Naturaleza");
    assert.equal(page.openGraph && "title" in page.openGraph ? page.openGraph.title : null, "Naturaleza");
    const pets = pageMetadata("es", "mascotas", getDictionary("es").pets.metaTitle, getDictionary("es").pets.metaDescription);
    assert.equal(pets.alternates?.canonical, "/mascotas");
    assert.deepEqual(pets.alternates?.languages, {
      es: "/mascotas",
      en: "/en/pets",
      fr: "/fr/animaux",
      "x-default": "/mascotas",
    });
    assert.match(String(pets.title), /Fotógrafo de mascotas en Medellín/);
  });

  it("omite la verificación de Google si GOOGLE_SITE_VERIFICATION está vacía", () => {
    const previous = process.env.GOOGLE_SITE_VERIFICATION;
    delete process.env.GOOGLE_SITE_VERIFICATION;
    try {
      assert.equal(rootMetadata("es").verification, undefined);
      process.env.GOOGLE_SITE_VERIFICATION = "   ";
      assert.equal(rootMetadata("es").verification, undefined);
    } finally {
      if (previous === undefined) delete process.env.GOOGLE_SITE_VERIFICATION;
      else process.env.GOOGLE_SITE_VERIFICATION = previous;
    }
  });

  it("publica verification.google cuando GOOGLE_SITE_VERIFICATION tiene valor", () => {
    const previous = process.env.GOOGLE_SITE_VERIFICATION;
    process.env.GOOGLE_SITE_VERIFICATION = "  token-de-prueba  ";
    try {
      assert.deepEqual(rootMetadata("es").verification, { google: "token-de-prueba" });
      assert.deepEqual(rootMetadata("en").verification, { google: "token-de-prueba" });
    } finally {
      if (previous === undefined) delete process.env.GOOGLE_SITE_VERIFICATION;
      else process.env.GOOGLE_SITE_VERIFICATION = previous;
    }
  });

  it("permite rastreadores de Google e IA y oculta admin y API", () => {
    const data = robots();
    const rules = Array.isArray(data.rules) ? data.rules : [data.rules];
    const agents = rules.map((rule) => rule.userAgent).flat();
    for (const agent of ["Googlebot", "OAI-SearchBot", "GPTBot", "PerplexityBot", "ClaudeBot"]) {
      assert.ok(agents.includes(agent), agent);
    }
    for (const rule of rules) {
      const disallow = Array.isArray(rule.disallow) ? rule.disallow : [rule.disallow];
      assert.ok(disallow.includes("/admin"));
      assert.ok(disallow.includes("/api/"));
    }
    assert.equal(data.sitemap, "https://mvillegas-gallery.vercel.app/sitemap.xml");
  });

  it("incluye todas las rutas públicas en el sitemap", async () => {
    const urls = (await sitemap()).map((entry) => entry.url);
    for (const path of ["", "/naturaleza", "/retratos", "/eventos", "/viajes", "/mascotas", "/impresiones", "/contacto", "/blog", "/en", "/en/pets", "/fr/nature", "/fr/animaux"]) {
      const expected = path ? `https://mvillegas-gallery.vercel.app${path}` : "https://mvillegas-gallery.vercel.app";
      assert.ok(urls.includes(expected), expected);
    }
    assert.equal(urls.length, 25);
    const pets = (await sitemap()).find((entry) => entry.url === "https://mvillegas-gallery.vercel.app/mascotas");
    assert.equal(pets?.alternates?.languages?.en, "https://mvillegas-gallery.vercel.app/en/pets");
    assert.equal(pets?.alternates?.languages?.fr, "https://mvillegas-gallery.vercel.app/fr/animaux");
  });

  it("incluye el blog en /llms.txt", async () => {
    const response = await llmsTxt();
    const body = await response.text();
    assert.match(body, /https:\/\/mvillegas-gallery\.vercel\.app\/blog/);
    assert.match(body, /Artículos del blog/);
    assert.match(body, /https:\/\/mvillegas-gallery\.vercel\.app\/mascotas/);
    assert.match(body, /https:\/\/mvillegas-gallery\.vercel\.app\/en\/pets/);
    assert.match(body, /https:\/\/mvillegas-gallery\.vercel\.app\/fr\/animaux/);
  });

  it("usa descripciones reales y rechaza nombres de archivo", () => {
    assert.equal(
      photoDescription("https://example.public.blob.vercel-storage.com/eventos/1-perro-sombrero-sin-recorte-1797515690673.jpg", "es"),
      "Perro con sombrero de paja",
    );
    assert.equal(
      photoAlt({ src: "/eventos/1-perro-sombrero-sin-recorte.jpg", alt: "1 perro sombrero sin recorte" }, "es", "Sesión con tu mascota"),
      "Perro con sombrero de paja",
    );
    assert.equal(getDictionary("es").skipToContent, "Saltar al contenido");
  });
});
