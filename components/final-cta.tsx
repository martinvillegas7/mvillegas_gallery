import Photo from "@/components/photo";
import Link from "next/link";
import WhatsappButton, { BUTTON_LIGHT } from "@/components/whatsapp-button";
import type { GalleryImage } from "@/lib/gallery-types";

export default function FinalCta({ photo }: { photo: GalleryImage | null }) {
  return (
    <section className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto bg-secondary rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-[3fr_2fr]">
        <div className="p-8 md:p-14 lg:p-20 flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-5">Contacto</p>
          <h2 className="font-serif text-4xl md:text-6xl leading-[1.02] mb-5">
            ¿Tienes una <em className="italic">fecha</em> en mente?
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md mb-8">
            Cuéntame la fecha, el lugar y la idea. Te respondo con disponibilidad.
          </p>
          <div className="flex flex-wrap gap-3">
            <WhatsappButton label="WhatsApp" />
            <Link href="/contacto" className={BUTTON_LIGHT}>
              Otras formas de contacto
            </Link>
          </div>
        </div>
        <Photo photo={photo} alt="Retrato en París" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5] lg:aspect-auto lg:min-h-[520px] !rounded-none" />
      </div>
    </section>
  );
}
