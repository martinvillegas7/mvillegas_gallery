import Header from "@/components/header";
import Footer from "@/components/footer";
import ContactSection from "@/components/contact-section";
import CategoryGallery from "@/components/category-gallery";
import JsonLd from "@/components/json-ld";
import { galleryJsonLd } from "@/lib/json-ld";
import { listCategoryImages } from "@/lib/images";
import { withSizes } from "@/lib/image-size";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getSiteContent, textProps } from "@/lib/site-content";
import type { GalleryCategory } from "@/lib/categories";

export default async function CategoryPage({ locale, category }: { locale: Locale; category: GalleryCategory }) {
  const t = getDictionary(locale);
  const [photos, content] = await Promise.all([listCategoryImages(category).then(withSizes), getSiteContent()]);
  const tx = textProps(content, locale);
  return (
    <>
      <JsonLd data={galleryJsonLd(locale, category, photos, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
      <CategoryGallery
        category={category}
        title={tx(`gallery.${category}.title`, t.gallery.titles[category])}
        description={tx(`gallery.${category}.description`, t.gallery.descriptions[category])}
        photos={photos}
      />
      <ContactSection locale={locale} />
      </main>
      <Footer locale={locale} includeContact={false} />
    </>
  );
}
