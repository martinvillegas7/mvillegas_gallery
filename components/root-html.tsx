import type React from "react";
import SiteAnalytics from "@/components/site-analytics";
import { inter, bodoni } from "@/lib/fonts";
import { getDictionary, HTML_LANG, type Locale } from "@/lib/i18n";
import { AdminProvider } from "@/components/admin/edit-mode";

export default function RootHtml({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDictionary(locale);
  return (
    <html lang={HTML_LANG[locale]}>
      <body className={`${inter.variable} ${bodoni.variable} font-sans antialiased`}>
        <a href="#contenido" className="skip-link">
          {t.skipToContent}
        </a>
        <AdminProvider>{children}</AdminProvider>
        <SiteAnalytics />
      </body>
    </html>
  );
}
