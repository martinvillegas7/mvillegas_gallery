import type React from "react";
import { Analytics } from "@vercel/analytics/next";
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
        <Analytics />
      </body>
    </html>
  );
}
