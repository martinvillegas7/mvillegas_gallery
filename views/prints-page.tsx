import { Instagram } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ContactSection from "@/components/contact-section";
import JsonLd from "@/components/json-ld";
import { pageJsonLd } from "@/lib/json-ld";
import { listAllCategoryImages } from "@/lib/images";
import { getSiteContent, textProps } from "@/lib/site-content";
import { EditablePhoto, EditableText } from "@/components/admin/edit-mode";
import { instagramProfileUrl } from "@/lib/site-content-types";
import { focalPointStyle } from "@/lib/gallery-types";
import { BUTTON_DARK, BUTTON_LIGHT, WhatsappIcon } from "@/components/whatsapp-button";
import { optimizedSrc, optimizedSrcSet, photoAlt } from "@/lib/optimized-image";
import { whatsappHref } from "@/lib/contact-links";
import { getDictionary, type Locale } from "@/lib/i18n";

export default async function PrintsPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).prints;
  const [content, galleries] = await Promise.all([getSiteContent(), listAllCategoryImages()]);
  const tx = textProps(content, locale);
  const nature = galleries.naturaleza;
  const chosenPath = content.photos["prints-page"];
  const fallback =
    nature.find((image) => image.pathname.includes("naturaleza/dsc5324")) ??
    nature[0] ??
    null;
  const photo =
    (chosenPath ? Object.values(galleries).flat().find((image) => image.pathname === chosenPath) : undefined) ??
    fallback;

  return (
    <>
      <JsonLd data={pageJsonLd(locale, "impresiones", t.metaTitle, t.metaDescription, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
      <section className="w-full pt-28 md:pt-36 px-4 sm:px-6 lg:px-14">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <EditableText {...tx("prints.eyebrow", t.eyebrow)} as="p" className="text-xs tracking-[0.24em] uppercase text-muted-foreground mb-5" />
            <EditableText {...tx("prints.title", t.title)} as="h1" italics className="font-serif font-normal text-5xl md:text-[64px] leading-[1.05] mb-6" />
            <EditableText {...tx("prints.intro", t.intro)} as="p" multiline className="text-muted-foreground text-lg leading-relaxed mb-12 max-w-lg" />
            <ol className="space-y-8 mb-12">
              {t.steps.map((step, index) => (
                <li key={step.title} className="flex gap-5">
                  <span className="font-serif text-3xl leading-none w-6 shrink-0">{index + 1}</span>
                  <div>
                    <EditableText {...tx(`prints.step${index + 1}.title`, step.title)} as="h2" className="font-serif font-medium text-2xl mb-1" />
                    <EditableText {...tx(`prints.step${index + 1}.text`, step.text)} as="p" multiline className="text-muted-foreground leading-relaxed" />
                  </div>
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap gap-3">
              <a href={whatsappHref(t.whatsappMessage)} target="_blank" rel="noopener noreferrer" className={BUTTON_DARK}>
                <WhatsappIcon /> {t.order}
              </a>
              <a
                href={instagramProfileUrl(content.contact.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className={BUTTON_LIGHT}
              >
                <Instagram size={18} strokeWidth={1.7} aria-hidden="true" />
                {t.instagram}
              </a>
            </div>
          </div>
          <EditablePhoto slot="prints-page" current={photo?.pathname} fallback={fallback} defaultCategory="naturaleza">
          <div className="relative aspect-[4/5] bg-muted overflow-hidden rounded-2xl">
            {photo && (
              <img
                src={optimizedSrc(photo.src, 1080)}
                srcSet={optimizedSrcSet(photo.src)}
                sizes="(min-width: 1024px) 50vw, 100vw"
                alt={photoAlt(photo, locale, t.photoAlt)}
                className="absolute inset-0 w-full h-full object-cover"
                style={focalPointStyle(photo.focalPoint)}
                loading="eager"
                fetchPriority="high"
                decoding="async"
              />
            )}
          </div>
          </EditablePhoto>
        </div>
      </section>
      <ContactSection locale={locale} />
      </main>
      <Footer locale={locale} includeContact={false} />
    </>
  );
}
