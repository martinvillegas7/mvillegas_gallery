import Header from "@/components/header";
import Footer from "@/components/footer";
import ContactSection from "@/components/contact-section";
import JsonLd from "@/components/json-ld";
import { pageJsonLd } from "@/lib/json-ld";
import { getDictionary, type Locale } from "@/lib/i18n";
import { getSiteContent } from "@/lib/site-content";

export default async function ContactPage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale).contactPage;
  const content = await getSiteContent();
  return (
    <>
      <JsonLd data={pageJsonLd(locale, "contacto", t.metaTitle, t.metaDescription, content)} />
      <Header />
      <main id="contenido" className="w-full overflow-hidden">
        <ContactSection asPage locale={locale} />
      </main>
      <Footer locale={locale} includeContact={false} />
    </>
  );
}
