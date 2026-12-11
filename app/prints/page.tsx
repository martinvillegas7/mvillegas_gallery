import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { listCategoryImages } from "@/lib/images";
import { getSiteContent } from "@/lib/site-content";
import { instagramProfileUrl } from "@/lib/site-content-types";
import { focalPointStyle } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";

export const revalidate = 300;

export const metadata = {
  title: "Prints · Martín Villegas",
  description:
    "Impresiones firmadas de fotos de naturaleza y viajes de Martín Villegas. Envíos en Colombia y Europa.",
};

const STEPS = [
  {
    title: "Elige la foto",
    text: "Cualquiera de las galerías. Guarda el enlace o haz una captura.",
  },
  {
    title: "Escríbeme",
    text: "Dime la foto, el tamaño aproximado y la ciudad de envío.",
  },
  {
    title: "Te cotizo y la imprimo",
    text: "Te mando precio y tiempo de entrega. Cada print va firmado.",
  },
];

export default async function PrintsPage() {
  const [content, nature] = await Promise.all([
    getSiteContent(),
    listCategoryImages("naturaleza"),
  ]);
  const photo = nature.find((image) => image.isHero) ?? nature[0] ?? null;

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <section className="w-full pt-28 md:pt-36 pb-24 md:pb-32 px-4 sm:px-6 lg:px-14">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <p className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-5">Prints</p>
            <h1 className="font-serif font-normal text-5xl md:text-[64px] leading-[1.05] mb-6">
              Lleva una foto a tu pared.
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-12 max-w-lg">
              Todas las fotos de la web se pueden pedir impresas y firmadas. Envíos en
              Colombia y Europa.
            </p>
            <ol className="space-y-8 mb-12">
              {STEPS.map((step, index) => (
                <li key={step.title} className="flex gap-5">
                  <span className="font-serif text-3xl leading-none w-6 shrink-0">{index + 1}</span>
                  <div>
                    <h2 className="font-serif font-medium text-2xl mb-1">{step.title}</h2>
                    <p className="text-muted-foreground leading-relaxed">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contacto"
                className="px-7 py-3.5 bg-foreground text-background text-sm hover:opacity-85 transition-opacity"
              >
                Pedir un print
              </Link>
              <a
                href={instagramProfileUrl(content.contact.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-7 py-3.5 border border-foreground text-sm hover:bg-foreground hover:text-background transition-colors"
              >
                Escríbeme por Instagram
              </a>
            </div>
          </div>
          <div className="relative aspect-[4/5] bg-muted overflow-hidden">
            {photo && (
              <img
                src={optimizedSrc(photo.src, 1080)}
                srcSet={optimizedSrcSet(photo.src)}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt={photoAlt(photo.alt, "Foto de naturaleza disponible como print")}
                className="absolute inset-0 w-full h-full object-cover"
                style={focalPointStyle(photo.focalPoint)}
              />
            )}
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
