import type React from "react";
import { Analytics } from "@vercel/analytics/next";
import { inter, bodoni } from "@/lib/fonts";
import type { Locale } from "@/lib/i18n";
import { AdminProvider } from "@/components/admin/edit-mode";

export default function RootHtml({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale}>
      <body className={`${inter.variable} ${bodoni.variable} font-sans antialiased`}>
        <AdminProvider>{children}</AdminProvider>
        <Analytics />
      </body>
    </html>
  );
}
