"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import BrandLogo from "@/components/brand-logo";
import { BUTTON_DARK } from "@/components/whatsapp-button";
import { getDictionary, homeSection, localeFromPath, path, translatePath, type Locale } from "@/lib/i18n";

function LanguageSwitch({ pathname, className = "" }: { pathname: string; className?: string }) {
  const current = localeFromPath(pathname);
  const label = getDictionary(current).nav.language;
  return (
    <div className={`flex items-center gap-1 text-[13px] tracking-[0.14em] ${className}`} aria-label={label} role="group">
      {(["es", "en"] as Locale[]).map((locale, index) => (
        <span key={locale} className="flex items-center gap-1">
          {index > 0 && <span className="text-foreground/30" aria-hidden="true">·</span>}
          {locale === current ? (
            <span className="text-foreground font-medium" aria-current="true">{locale.toUpperCase()}</span>
          ) : (
            <a
              href={translatePath(pathname, locale)}
              hrefLang={locale}
              lang={locale}
              className="text-foreground/55 hover:text-foreground transition-colors"
            >
              {locale.toUpperCase()}
            </a>
          )}
        </span>
      ))}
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
    { label: t.about, href: homeSection(locale, "about") },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/60">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-14">
        <div className="flex justify-between items-center h-20">
          <BrandLogo />

          <nav className="hidden lg:flex items-center gap-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] uppercase tracking-[0.14em] transition-colors ${
                  pathname === item.href ? "text-foreground" : "text-foreground/75 hover:text-foreground"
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

          <div className="lg:hidden flex items-center gap-4">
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
          <nav className="lg:hidden pb-6 space-y-1">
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
