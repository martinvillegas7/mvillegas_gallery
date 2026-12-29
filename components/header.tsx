"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Globe, Menu, X } from "lucide-react";
import BrandLogo from "@/components/brand-logo";
import { BUTTON_DARK } from "@/components/whatsapp-button";
import { getDictionary, homeSection, LOCALES, localeFromPath, path, translatePath, type Locale } from "@/lib/i18n";

const LANGUAGE_NAMES: Record<Locale, string> = { es: "Español", en: "English", fr: "Français" };

// Banderas dibujadas en SVG (los emojis de bandera no se ven en Windows):
// Colombia, Reino Unido y Francia.
function Flag({ locale }: { locale: Locale }) {
  const id = `flag${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox={locale === "en" ? "0 0 60 30" : "0 0 30 20"}
      preserveAspectRatio="xMidYMid slice"
      width="21"
      height="14"
      aria-hidden="true"
      className="shrink-0 rounded-[3px] ring-1 ring-black/10"
    >
      {locale === "es" && (
        <>
          <rect width="30" height="10" fill="#FCD116" />
          <rect y="10" width="30" height="5" fill="#003893" />
          <rect y="15" width="30" height="5" fill="#CE1126" />
        </>
      )}
      {locale === "en" && (
        <>
          <clipPath id={`${id}-t`}>
            <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
          </clipPath>
          <rect width="60" height="30" fill="#012169" />
          <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
          <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${id}-t)`} stroke="#C8102E" strokeWidth="4" />
          <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
          <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
        </>
      )}
      {locale === "fr" && (
        <>
          <rect width="10" height="20" fill="#002654" />
          <rect x="10" width="10" height="20" fill="#FFFFFF" />
          <rect x="20" width="10" height="20" fill="#CE1126" />
        </>
      )}
    </svg>
  );
}

// Selector de idioma: un globo que abre la lista de idiomas.
function LanguageSwitch({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = localeFromPath(pathname);
  const label = getDictionary(current).nav.language;

  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === "Escape" : !ref.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="true"
        title={label}
        className="flex items-center justify-center w-10 h-10 rounded-full text-foreground/75 hover:text-foreground hover:bg-foreground/5 transition-colors cursor-pointer"
      >
        <Globe size={19} strokeWidth={1.6} />
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 min-w-44 rounded-2xl bg-background border border-border shadow-[0_12px_32px_-12px_rgba(20,20,20,0.3)] p-1.5 z-50">
          {LOCALES.map((locale) =>
            locale === current ? (
              <span key={locale} className="flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm font-medium bg-foreground/5" aria-current="true">
                <span className="flex items-center gap-2.5">
                  <Flag locale={locale} />
                  {LANGUAGE_NAMES[locale]}
                </span>
                <Check size={15} />
              </span>
            ) : (
              <a
                key={locale}
                href={translatePath(pathname, locale)}
                hrefLang={locale}
                lang={locale}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-foreground/80 hover:text-foreground hover:bg-foreground/5 transition-colors"
              >
                <Flag locale={locale} />
                {LANGUAGE_NAMES[locale]}
              </a>
            ),
          )}
        </div>
      )}
    </div>
  );
}

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname() ?? "/";
  const locale = localeFromPath(pathname);
  const t = getDictionary(locale).nav;

  const navItems = [
    { label: t.services, href: homeSection(locale, "servicios") },
    { label: t.portfolio, href: homeSection(locale, "portafolio") },
    { label: t.prints, href: path(locale, "impresiones") },
    { label: t.blog, href: "/blog" },
    { label: t.about, href: homeSection(locale, "about") },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/60">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-14">
        <div className="flex justify-between items-center h-20">
          <BrandLogo />

          <nav className="hidden lg:flex items-center gap-8" aria-label={t.main}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] uppercase tracking-[0.14em] transition-colors ${
                  pathname === item.href || (item.href === "/blog" && pathname.startsWith("/blog"))
                    ? "text-foreground"
                    : "text-foreground/75 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
            <LanguageSwitch pathname={pathname} />
            <Link href="#contacto" className={`${BUTTON_DARK} !py-2.5 !px-5`}>
              {t.contact}
            </Link>
          </nav>

          <div className="lg:hidden flex items-center gap-2">
            <LanguageSwitch pathname={pathname} />
            <button
              className="text-foreground cursor-pointer p-2 -mr-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? t.closeMenu : t.openMenu}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="lg:hidden pb-6 space-y-1" aria-label={t.main}>
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-1 py-3 text-sm uppercase tracking-[0.14em] text-foreground/80 hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
            <Link href="#contacto" onClick={() => setMobileMenuOpen(false)} className={`${BUTTON_DARK} w-full mt-3`}>
              {t.contact}
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
