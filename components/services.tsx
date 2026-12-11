import ScrollReveal from "@/components/scroll-reveal";
import Photo from "@/components/photo";
import WhatsappButton from "@/components/whatsapp-button";
import type { GalleryImage } from "@/lib/gallery-types";

export type Service = {
  title: string;
  text: string;
  price: string;
  photo: GalleryImage | null;
  alt: string;
  message: string;
};

// Precios: Martín todavía no los ha definido. "PRECIO_PENDIENTE" muestra la
// marca "por definir"; no publicar con precios inventados.
export const PRICE_PENDING = "PRECIO_PENDIENTE";

const Services = ({ services }: { services: Service[] }) => {
  return (
    <section id="servicios" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
            <h2 className="font-serif text-4xl md:text-[56px] leading-none">
              ¿Qué necesitas <em className="italic">fotografiar</em>?
            </h2>
            <p className="text-muted-foreground max-w-sm">
              Paquetes claros. Precio final según horas, lugar y entregables.
            </p>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {services.map((service, index) => (
            <ScrollReveal key={service.title} delay={index * 80}>
              <article className="flex flex-col h-full">
                <Photo
                  photo={service.photo}
                  alt={service.alt}
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-[4/5] mb-5"
                />
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                  0{index + 1}
                </p>
                <h3 className="font-serif text-2xl md:text-[28px] leading-tight mb-2">{service.title}</h3>
                <p className="text-muted-foreground leading-relaxed mb-5 flex-1">{service.text}</p>
                <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                  <span className="text-sm">
                    {service.price === PRICE_PENDING ? (
                      <>
                        Desde $___{" "}
                        <span className="ml-1 px-1.5 py-0.5 bg-[#f1dc8f] text-[11px] uppercase tracking-wide">
                          por definir
                        </span>
                      </>
                    ) : (
                      service.price
                    )}
                  </span>
                  <WhatsappButton label="Cotizar" message={service.message} className="!px-4 !py-2" />
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
