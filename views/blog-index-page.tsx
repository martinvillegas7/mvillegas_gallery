import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import JsonLd from "@/components/json-ld";
import { blogIndexJsonLd } from "@/lib/json-ld";
import { getPublishedPosts } from "@/lib/blog";
import { formatBlogDate, readingTimeMinutes } from "@/lib/blog-types";
import { getSiteContent } from "@/lib/site-content";
import { optimizedSrc, optimizedSrcSet } from "@/lib/optimized-image";

export default async function BlogIndexPage() {
  const [posts, content] = await Promise.all([getPublishedPosts(), getSiteContent()]);

  return (
    <>
      <JsonLd data={blogIndexJsonLd(posts, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
        <section className="w-full pt-28 md:pt-36 px-4 sm:px-6 lg:px-14 pb-20">
          <div className="max-w-[1100px] mx-auto">
            <p className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-5">Blog</p>
            <h1 className="font-serif font-normal text-5xl md:text-[64px] leading-[1.05] mb-6">
              Notas de campo, equipo y oficio.
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground mb-14">
              Textos de Martín Villegas Aristizábal sobre fotografía de fauna, las herramientas que usa y lo que pasa detrás de cada salida en Medellín y Colombia.
            </p>

            {posts.length === 0 ? (
              <div className="rounded-3xl border border-border bg-white/40 px-6 py-16 text-center">
                <p className="font-serif text-3xl mb-3">Pronto habrá artículos aquí.</p>
                <p className="text-muted-foreground max-w-lg mx-auto">
                  Estoy preparando notas sobre fauna, equipo y el trabajo de campo. Mientras tanto puedes ver el portafolio o escribirme.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <Link href="/naturaleza" className="rounded-full border border-border px-5 py-2.5 text-sm hover:border-foreground/40">
                    Ver naturaleza
                  </Link>
                  <Link href="/contacto" className="rounded-full bg-[#141414] text-white px-5 py-2.5 text-sm">
                    Contacto
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {posts.map((post, index) => (
                  <li key={post.slug}>
                    <article>
                      <Link href={`/blog/${post.slug}`} className="group block">
                        <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-muted mb-5">
                          {post.cover ? (
                            <img
                              src={optimizedSrc(post.cover.url, index === 0 ? 1080 : 640)}
                              srcSet={optimizedSrcSet(post.cover.url)}
                              sizes="(min-width: 768px) 520px, 100vw"
                              alt={post.cover.alt}
                              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                              loading={index === 0 ? "eager" : "lazy"}
                              fetchPriority={index === 0 ? "high" : undefined}
                            />
                          ) : null}
                        </div>
                        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-2">
                          {[post.category, post.publishedAt ? formatBlogDate(post.publishedAt) : null, `${readingTimeMinutes(post.body)} min`]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                        <h2 className="font-serif text-3xl leading-tight mb-3 group-hover:opacity-75">{post.title}</h2>
                        <p className="text-muted-foreground leading-relaxed">{post.excerpt}</p>
                        {post.tags.length > 0 ? (
                          <p className="mt-3 text-sm text-muted-foreground">{post.tags.join(" · ")}</p>
                        ) : null}
                      </Link>
                    </article>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>
      <Footer locale="es" />
    </>
  );
}
