import Link from "next/link";
import { Instagram, Mail } from "lucide-react";
import ContactSection from "@/components/contact-section";
import WhatsappFloat from "@/components/whatsapp-float";
import { WhatsappIcon } from "@/components/whatsapp-button";
import { GALLERY_CATEGORIES } from "@/lib/categories";
import { getDictionary, path, type Locale } from "@/lib/i18n";
import { WHATSAPP_NUMBER, whatsappHref } from "@/lib/contact-links";
import { getSiteContent, instagramProfileUrl } from "@/lib/site-content";

function formatPhone(number: string) {
  // 573147682070 -> +57 314 768 2070
  const m = number.match(/^57(\d{3})(\d{3})(\d{4})$/);
  return m ? `+57 ${m[1]} ${m[2]} ${m[3]}` : `+${number}`;
}

type FooterProps = {
  // En /contacto el formulario es el contenido principal de la página.
  contactAsPage?: boolean;
  locale: Locale;
  includeContact?: boolean;
};

export default async function Footer({ contactAsPage = false, locale, includeContact = true }: FooterProps) {
  const t = getDictionary(locale);
  const content = await getSiteContent();
  const instagram = content.contact.instagram.replace(/^@/, "");
  const email = content.contact.email;

  const contactLinks = [
    WHATSAPP_NUMBER && {
      icon: <WhatsappIcon size={18} />,
      label: formatPhone(WHATSAPP_NUMBER),
      href: whatsappHref(t.whatsappDefault),
      external: true,
    },
    instagram && {
      icon: <Instagram size={18} strokeWidth={1.6} />,
      label: `@${instagram}`,
      href: instagramProfileUrl(instagram),
      external: true,
    },
    email && {
      icon: <Mail size={18} strokeWidth={1.6} />,
      label: email,
      href: `mailto:${email}`,
      external: false,
    },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; href: string; external: boolean }[];

  const explore = [
    ...GALLERY_CATEGORIES.map((category) => ({
      label: t.categories[category],
      href: path(locale, category),
    })),
    { label: t.portfolio.pets, href: path(locale, "mascotas") },
    { label: t.nav.prints, href: path(locale, "impresiones") },
    { label: t.nav.blog, href: "/blog" },
  ];

  return (
    <>
      {includeContact ? <ContactSection asPage={contactAsPage} locale={locale} /> : null}
      <footer className="w-full px-4 sm:px-6 lg:px-14 pt-20 md:pt-28 pb-28">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1.2fr] gap-12 md:gap-10 pb-12 border-b border-border">
            <div>
              <Link href={path(locale, "home")} className="inline-flex items-center gap-4 hover:opacity-75 transition-opacity">
                <img
                  src="/logo-martin-villegas.png"
                  alt={t.logoAlt}
                  width={400}
                  height={347}
                  loading="lazy"
                  decoding="async"
                  className="h-20 w-auto"
                />
                <span className="font-serif text-3xl leading-none">
                  Martín
                  <br />
                  Villegas
                </span>
              </Link>
              <p className="mt-6 text-xs uppercase tracking-[0.28em] text-muted-foreground">
                {t.hero.eyebrow}
              </p>
            </div>

            <nav aria-label={t.footer.galleries}>
              <p className="font-serif text-xl mb-5">{t.footer.galleries}</p>
              <ul className="space-y-3">
                {explore.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-muted-foreground hover:text-foreground transition-colors">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <p className="font-serif text-xl mb-5">{t.footer.talk}</p>
              <ul className="space-y-4">
                {contactLinks.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group inline-flex items-center gap-3 text-foreground/80 hover:text-foreground transition-colors"
                    >
                      <span className="w-10 h-10 shrink-0 rounded-full bg-white/70 border border-foreground/10 flex items-center justify-center shadow-[0_4px_14px_-8px_rgba(20,20,20,0.3)] group-hover:bg-white transition">
                        {item.icon}
                      </span>
                      <span className="break-all">{item.label}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row justify-between gap-3 text-sm text-muted-foreground">
            <p>© {new Date().getFullYear()} Martín Villegas</p>
            <p>{t.footer.place}</p>
          </div>
        </div>
      </footer>
      <WhatsappFloat label={t.footer.whatsappLabel} message={t.whatsappDefault} />
    </>
  );
}
