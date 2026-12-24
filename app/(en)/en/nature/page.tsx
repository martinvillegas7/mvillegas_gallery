import CategoryPage from "@/views/category-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("en");
export const metadata = pageMetadata("en", "naturaleza", t.gallery.metaTitles.naturaleza, t.gallery.metaDescriptions.naturaleza);

export default function Page() {
  return <CategoryPage locale="en" category="naturaleza" />;
}
