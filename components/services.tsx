import Link from "next/link";
import ScrollReveal from "@/components/scroll-reveal";
import Photo from "@/components/photo";
import type { GalleryImage } from "@/lib/gallery-types";
import { type Locale } from "@/lib/i18n";
import type { TextProps } from "@/lib/site-content-types";
import { EditablePhoto, EditableText } from "@/components/admin/edit-mode";

export type Service = {
  key: string;
  title: TextProps;
  text: TextProps;
  photo: GalleryImage | null;
  fallback: GalleryImage | null;
  links: { label: string; href: string }[];
};

const Services = ({ services, locale, title }: { services: Service[]; locale: Locale; title: TextProps }) => {
  return (
    <section id="servicios" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10 md:mb-14">
            <EditableText {...title} as="h2" italics className="font-serif text-4xl md:text-[56px] leading-none" />
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12">
          {services.map((service, index) => (
            <ScrollReveal key={service.key} delay={index * 80}>
              <div className="group flex flex-col h-full">
                <EditablePhoto slot={`card-${service.key}`} current={service.photo?.pathname} fallback={service.fallback} className="mb-5" label="Cambiar foto de la tarjeta">
                <Link href={service.links[0].href} tabIndex={-1} aria-hidden="true">
                  <Photo
                    photo={service.photo}
                    alt={service.title.value}
                    locale={locale}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="aspect-[4/5] transition-shadow duration-500 group-hover:shadow-[0_16px_40px_-16px_rgba(20,20,20,0.45)]"
                  />
                </Link>
                </EditablePhoto>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                  0{index + 1}
                </p>
                <EditableText {...service.title} as="h3" className="font-serif text-2xl md:text-[28px] leading-tight mb-2" />
                <div className="flex-1 mb-4">
                  <EditableText {...service.text} as="p" multiline className="text-muted-foreground leading-relaxed" />
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1">
                  {service.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-sm text-foreground/80 hover:text-foreground underline-offset-4 hover:underline transition-colors"
                    >
                      {link.label} <span aria-hidden="true">→</span>
                    </Link>
                  ))}
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;
