import PetsPage from "@/views/pets-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("fr").pets;
export const metadata = pageMetadata("fr", "mascotas", t.metaTitle, t.metaDescription);

export default function Page() {
  return <PetsPage locale="fr" />;
}
