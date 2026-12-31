import Header from "@/components/header";
import Footer from "@/components/footer";
import ContactSection from "@/components/contact-section";
import CategoryGallery from "@/components/category-gallery";
import JsonLd from "@/components/json-ld";
import ScrollReveal from "@/components/scroll-reveal";
import WhatsappButton from "@/components/whatsapp-button";
import { petsJsonLd } from "@/lib/json-ld";
import { listAllCategoryImages } from "@/lib/images";
import { withSizes } from "@/lib/image-size";
import { dedupePetPhotos, listPetPhotos } from "@/lib/pets";
import { getGalleryHashes } from "@/lib/gallery-hashes-store";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getSiteContent, textProps } from "@/lib/site-content";

export default async function PetsPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [galleries, content, hashes] = await Promise.all([
    listAllCategoryImages(),
    getSiteContent(),
    getGalleryHashes({ fresh: false }),
  ]);
  const photos = await withSizes(dedupePetPhotos(listPetPhotos(galleries, content), hashes.entries));
  const tx = textProps(content, locale);

  return (
    <>
      <JsonLd data={petsJsonLd(locale, photos, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
        <CategoryGallery
          eyebrow={tx("pets.title", t.pets.title)}
          title={tx("pets.heading", t.pets.heading)}
          description={tx("pets.description", t.pets.description)}
          photos={photos}
        />
        <section id="como-es-la-sesion" className="w-full px-4 sm:px-6 lg:px-14 pb-8 md:pb-12 scroll-mt-20">
          <div className="max-w-[1440px] mx-auto border-t border-border pt-16 md:pt-20">
            <ScrollReveal>
              <h2 className="font-serif text-4xl md:text-[56px] leading-none mb-12 md:mb-16">{t.pets.sessionTitle}</h2>
            </ScrollReveal>
            <ol className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 md:gap-12">
              {t.pets.steps.map((step, index) => (
                <ScrollReveal key={step.title} delay={index * 80}>
                  <li className="list-none">
                    <span className="font-serif italic text-5xl text-muted-foreground">{index + 1}</span>
                    <h3 className="font-serif text-2xl md:text-3xl mt-3 mb-2">{step.title}</h3>
                    <p className="text-muted-foreground leading-relaxed max-w-sm">{step.text}</p>
                  </li>
                </ScrollReveal>
              ))}
            </ol>
            <div className="mt-12 md:mt-16">
              <WhatsappButton label={t.pets.whatsapp} message={t.pets.whatsappMessage} />
            </div>
          </div>
        </section>
        <ContactSection locale={locale} />
      </main>
      <Footer locale={locale} includeContact={false} />
    </>
  );
}
