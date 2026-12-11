import CategoryPage from "@/views/category-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("es");
export const metadata = pageMetadata("es", "naturaleza", `${t.gallery.titles.naturaleza} · Martín Villegas`, t.gallery.descriptions.naturaleza);

export default function Page() {
  return <CategoryPage locale="es" category="naturaleza" />;
}
