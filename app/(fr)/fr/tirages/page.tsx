import PrintsPage from "@/views/prints-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("fr").prints;
export const metadata = pageMetadata("fr", "impresiones", t.metaTitle, t.metaDescription);

export default function Page() {
  return <PrintsPage locale="fr" />;
}
