import Header from "@/components/header";
import Footer from "@/components/footer";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

const t = getDictionary("es").contactPage;
export const metadata = pageMetadata("es", "contacto", t.metaTitle, t.metaDescription);

export default function Page() {
  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Footer locale="es" contactAsPage />
    </main>
  );
}
