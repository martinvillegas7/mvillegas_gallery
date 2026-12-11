import Link from "next/link";
import ScrollReveal from "@/components/scroll-reveal";
import { focalPointStyle, type GalleryImage } from "@/lib/gallery-types";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";

const SERVICES = [
  {
    title: "Agencias de viaje",
    text: "Licencias de fotos de destino para catálogos y redes, o voy con tu grupo y documento el viaje.",
  },
  {
    title: "Eventos",
    text: "Empresas, celebraciones y lanzamientos. Fotos naturales, sin interrumpir lo que pasa.",
  },
  {
    title: "Retratos",
    text: "Sesiones personales y de marca, en exteriores o en tu espacio.",
  },
];

type OfferProps = {
  printsPhoto?: GalleryImage | null;
};

const Offer = ({ printsPhoto = null }: OfferProps) => {
  return (
    <section className="w-full pt-24 md:pt-32 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="bg-secondary flex flex-col lg:flex-row">
            <div className="relative lg:w-[58%] aspect-[3/2] bg-muted overflow-hidden">
              {printsPhoto && (
                <img
                  src={optimizedSrc(printsPhoto.src, 1080)}
                  srcSet={optimizedSrcSet(printsPhoto.src)}
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  alt={photoAlt(printsPhoto.alt, "Foto disponible como print")}
                  className="absolute inset-0 w-full h-full object-cover"
                  style={focalPointStyle(printsPhoto.focalPoint)}
                  loading="lazy"
                />
              )}
            </div>
            <div className="lg:w-[42%] p-8 md:p-14 flex flex-col justify-center gap-5">
              <p className="text-xs tracking-[0.24em] uppercase text-muted-foreground">Prints</p>
              <h2 className="font-serif font-normal text-4xl md:text-[44px] leading-[1.1]">
                Lleva una de estas fotos a tu pared.
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Impresiones firmadas, en el tamaño que necesites. Envíos en Colombia y Europa.
              </p>
              <Link
                href="/prints"
                className="self-start px-7 py-3.5 bg-foreground text-background text-sm hover:opacity-85 transition-opacity"
              >
                Cómo pedir un print
              </Link>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 pt-24 md:pt-32">
          {SERVICES.map((service, index) => (
            <ScrollReveal key={service.title} delay={index * 80}>
              <div>
                <h3 className="font-serif font-medium text-[28px] mb-2">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed mb-4">{service.text}</p>
                <Link href="/contacto" className="text-sm border-b border-foreground">
                  Cotizar
                </Link>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Offer;
