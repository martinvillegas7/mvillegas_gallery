import PrintsPage from "@/views/prints-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("es").prints;
export const metadata = pageMetadata("es", "impresiones", t.metaTitle, t.metaDescription);

export default function Page() {
  return <PrintsPage locale="es" />;
}
