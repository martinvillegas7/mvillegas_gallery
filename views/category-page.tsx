import Header from "@/components/header";
import Footer from "@/components/footer";
import CategoryGallery from "@/components/category-gallery";
import { listCategoryImages } from "@/lib/images";
import { withSizes } from "@/lib/image-size";
import { getDictionary, type Locale } from "@/lib/i18n";
import type { GalleryCategory } from "@/lib/categories";

export default async function CategoryPage({ locale, category }: { locale: Locale; category: GalleryCategory }) {
  const t = getDictionary(locale);
  const photos = await withSizes(await listCategoryImages(category));
  return (
    <main className="w-full overflow-hidden">
      <Header />
      <CategoryGallery
        title={t.gallery.titles[category]}
        description={t.gallery.descriptions[category]}
        photos={photos}
      />
      <Footer locale={locale} />
    </main>
  );
}
