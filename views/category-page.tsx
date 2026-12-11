import Header from "@/components/header";
import Footer from "@/components/footer";
import CategoryGallery from "@/components/category-gallery";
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
    <main className="w-full overflow-hidden">
      <Header />
      <CategoryGallery
        category={category}
        title={tx(`gallery.${category}.title`, t.gallery.titles[category])}
        description={tx(`gallery.${category}.description`, t.gallery.descriptions[category])}
        photos={photos}
      />
      <Footer locale={locale} />
    </main>
  );
}
