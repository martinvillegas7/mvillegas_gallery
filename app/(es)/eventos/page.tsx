import CategoryPage from "@/views/category-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("es");
export const metadata = pageMetadata("es", "eventos", `${t.gallery.titles.eventos} · Martín Villegas`, t.gallery.descriptions.eventos);

export default function Page() {
  return <CategoryPage locale="es" category="eventos" />;
}
