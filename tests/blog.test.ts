import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  applyBlogInput,
  parseBlogStore,
  publishedPosts,
  readingTimeMinutes,
  uniqueSlug,
} from "@/lib/blog-types";
import { isSafeHref, isSafeImageSrc, parseMarkdown } from "@/lib/markdown";
import { blogIndexMetadata, blogPostMetadata } from "@/lib/blog-metadata";
import { blogIndexJsonLd, blogPostJsonLd } from "@/lib/json-ld";
import { DEFAULT_SITE_CONTENT } from "@/lib/site-content-types";

const BLOG_SOURCE = readFileSync(new URL("../lib/blog.ts", import.meta.url), "utf8");
const BLOB_SOURCE = readFileSync(new URL("../lib/blob-json.ts", import.meta.url), "utf8");

describe("blog", () => {
  it("guarda los artículos en un único JSON público, sin list()", () => {
    assert.match(BLOG_SOURCE, /blog-posts\.json|BLOG_PATHNAME/);
    assert.match(BLOG_SOURCE, /fetchBlobJson/);
    assert.match(BLOG_SOURCE, /mutateBlobJson/);
    assert.doesNotMatch(BLOG_SOURCE, /\blist\s*\(/);
    assert.doesNotMatch(BLOB_SOURCE, /\blist\s*\(/);
  });

  it("solo publica artículos con estado publicado", () => {
    const store = parseBlogStore({
      updatedAt: 4,
      posts: [
        {
          id: "1",
          slug: "aves-en-el-valle",
          title: "Aves en el valle",
          excerpt: "Una salida al amanecer.",
          body: "Texto publicado.",
          status: "publicado",
          publishedAt: 10,
          createdAt: 8,
          updatedAt: 10,
        },
        {
          id: "2",
          slug: "borrador-lentes",
          title: "Lentes",
          excerpt: "Todavía no.",
          body: "Borrador.",
          status: "borrador",
          createdAt: 9,
          updatedAt: 9,
        },
      ],
    });
    assert.equal(publishedPosts(store).length, 1);
    assert.equal(publishedPosts(store)[0]?.slug, "aves-en-el-valle");
  });

  it("genera slugs únicos y calcula el tiempo de lectura", () => {
    assert.equal(uniqueSlug("Aves en Medellín", ["aves-en-medellin"]), "aves-en-medellin-2");
    assert.equal(readingTimeMinutes("palabra ".repeat(400)), 2);
  });

  it("exige extracto y cuerpo para publicar", () => {
    assert.throws(() => applyBlogInput(null, { title: "Hola", status: "publicado", excerpt: "", body: "Texto" }, []));
    const post = applyBlogInput(
      null,
      { title: "Equipo para aves", status: "publicado", excerpt: "Lo que llevo.", body: "Uso un teleobjetivo." },
      [],
    );
    assert.equal(post.status, "publicado");
    assert.equal(post.slug, "equipo-para-aves");
    assert.ok(post.publishedAt);
  });

  it("interpreta markdown y rechaza enlaces peligrosos", () => {
    const blocks = parseMarkdown("## Equipo\n\nUso un **teleobjetivo** y [la galería](/naturaleza).\n\n- aves\n- espera\n\n> Paciencia.\n\n![Tucán](https://cdn.example/tucan.jpg)");
    assert.equal(blocks[0]?.type, "heading");
    assert.equal(blocks[1]?.type, "paragraph");
    assert.equal(blocks[2]?.type, "list");
    assert.equal(blocks[3]?.type, "blockquote");
    assert.equal(blocks[4]?.type, "image");
    assert.equal(isSafeHref("javascript:alert(1)"), false);
    assert.equal(isSafeHref("/naturaleza"), true);
    assert.equal(isSafeImageSrc("data:text/html,hi"), false);
    const unsafe = parseMarkdown("[haz clic](javascript:alert(1))");
    assert.equal(unsafe[0]?.type, "paragraph");
    if (unsafe[0]?.type === "paragraph") {
      assert.equal(unsafe[0].children.some((node) => node.type === "link"), false);
    }
  });

  it("arma metadata y JSON-LD del artículo", () => {
    const post = applyBlogInput(
      null,
      {
        title: "Cómo fotografío aves",
        excerpt: "Consejos de campo en Antioquia.",
        body: "Salgo temprano.",
        status: "publicado",
        tags: ["aves", "fauna"],
        category: "Fauna",
        cover: { pathname: "naturaleza/ave.jpg", url: "https://cdn.example/ave.jpg", alt: "Ave" },
      },
      [],
    );
    const meta = blogPostMetadata(post);
    assert.equal(meta.alternates?.canonical, "/blog/como-fotografio-aves");
    assert.equal(meta.openGraph && "type" in meta.openGraph ? meta.openGraph.type : null, "article");
    const index = blogIndexMetadata();
    assert.equal(index.alternates?.canonical, "/blog");
    const json = JSON.stringify(blogPostJsonLd(post, DEFAULT_SITE_CONTENT));
    assert.match(json, /BlogPosting/);
    assert.match(json, /Martín Villegas Aristizábal/);
    assert.match(json, /BreadcrumbList/);
    assert.match(JSON.stringify(blogIndexJsonLd([post], DEFAULT_SITE_CONTENT)), /"@type":"Blog"/);
  });
});
