import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/header";
import Footer from "@/components/footer";
import JsonLd from "@/components/json-ld";
import BlogMarkdown from "@/components/blog-markdown";
import { blogPostJsonLd } from "@/lib/json-ld";
import { getPublishedPost, getPublishedPosts, relatedPosts } from "@/lib/blog";
import { formatBlogDate, readingTimeMinutes } from "@/lib/blog-types";
import { getSiteContent } from "@/lib/site-content";
import { optimizedSrc, optimizedSrcSet } from "@/lib/optimized-image";

const GALLERIES = [
  { href: "/naturaleza", label: "Naturaleza" },
  { href: "/retratos", label: "Retratos" },
  { href: "/eventos", label: "Eventos" },
  { href: "/viajes", label: "Viajes" },
  { href: "/impresiones", label: "Impresiones" },
];

export default async function BlogArticlePage({ slug }: { slug: string }) {
  const [post, posts, content] = await Promise.all([
    getPublishedPost(slug),
    getPublishedPosts(),
    getSiteContent(),
  ]);
  if (!post) notFound();

  const related = relatedPosts(post, posts);
  const minutes = readingTimeMinutes(post.body);

  return (
    <>
      <JsonLd data={blogPostJsonLd(post, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
        <article className="w-full pt-28 md:pt-36 px-4 sm:px-6 lg:px-14 pb-16">
          <div className="max-w-[760px] mx-auto">
            <p className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-5">
              <Link href="/blog" className="hover:text-foreground">
                Blog
              </Link>
              {post.category ? ` · ${post.category}` : ""}
            </p>
            <h1 className="font-serif font-normal text-4xl md:text-[56px] leading-[1.08] mb-6">{post.title}</h1>
            <p className="text-sm text-muted-foreground mb-8">
              {[
                post.publishedAt ? formatBlogDate(post.publishedAt) : null,
                `${minutes} min de lectura`,
                "Martín Villegas Aristizábal",
              ]
                .filter(Boolean)
                .join(" · ")}
            </p>
            {post.excerpt ? <p className="text-xl leading-relaxed text-foreground/80 mb-10">{post.excerpt}</p> : null}
          </div>

          {post.cover ? (
            <div className="max-w-[1100px] mx-auto mb-12">
              <img
                src={optimizedSrc(post.cover.url, 1920)}
                srcSet={optimizedSrcSet(post.cover.url)}
                sizes="(min-width: 1100px) 1100px, 100vw"
                alt={post.cover.alt}
                className="w-full rounded-2xl object-cover max-h-[72vh]"
                loading="eager"
                fetchPriority="high"
              />
            </div>
          ) : null}

          <div className="max-w-[760px] mx-auto">
            <BlogMarkdown source={post.body} />

            {post.tags.length > 0 ? (
              <ul className="mt-10 flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag} className="rounded-full border border-border px-3 py-1 text-sm text-muted-foreground">
                    {tag}
                  </li>
                ))}
              </ul>
            ) : null}

            <aside className="mt-14 rounded-3xl border border-border bg-white/50 p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">Autor</p>
              <h2 className="font-serif text-3xl mb-3">Martín Villegas Aristizábal</h2>
              <p className="text-muted-foreground leading-relaxed mb-5">
                Fotógrafo en Medellín. Trabajo naturaleza y fauna, retratos, eventos y viajes, y escribo sobre el equipo y las salidas de campo.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/contacto" className="rounded-full bg-[#141414] text-white px-5 py-2.5 text-sm">
                  Escribirme
                </Link>
                <Link href="/blog" className="rounded-full border border-border px-5 py-2.5 text-sm hover:border-foreground/40">
                  Volver al blog
                </Link>
              </div>
            </aside>

            <nav aria-label="Galerías relacionadas" className="mt-12">
              <h2 className="font-serif text-2xl mb-4">Ver el portafolio</h2>
              <ul className="flex flex-wrap gap-2">
                {GALLERIES.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="inline-flex rounded-full border border-border px-4 py-2 text-sm hover:border-foreground/40">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            {related.length > 0 ? (
              <section className="mt-14">
                <h2 className="font-serif text-2xl mb-6">También te puede interesar</h2>
                <ul className="space-y-5">
                  {related.map((item) => (
                    <li key={item.slug}>
                      <Link href={`/blog/${item.slug}`} className="group block">
                        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-1">
                          {item.category || "Artículo"}
                        </p>
                        <p className="font-serif text-2xl group-hover:opacity-75">{item.title}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </article>
      </main>
      <Footer locale="es" />
    </>
  );
}
