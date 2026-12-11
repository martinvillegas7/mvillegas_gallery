import CategoryPage from "@/views/category-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("fr");
export const metadata = pageMetadata("fr", "retratos", `${t.gallery.titles.retratos} · Martín Villegas`, t.gallery.descriptions.retratos);

export default function Page() {
  return <CategoryPage locale="fr" category="retratos" />;
}
