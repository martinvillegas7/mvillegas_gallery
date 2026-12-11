import CategoryPage from "@/views/category-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("fr");
export const metadata = pageMetadata("fr", "eventos", `${t.gallery.titles.eventos} · Martín Villegas`, t.gallery.descriptions.eventos);

export default function Page() {
  return <CategoryPage locale="fr" category="eventos" />;
}
