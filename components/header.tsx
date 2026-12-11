"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import BrandLogo from "@/components/brand-logo";
import { BUTTON_DARK } from "@/components/whatsapp-button";

const navItems = [
  { label: "Servicios", href: "/#servicios" },
  { label: "Portafolio", href: "/#portafolio" },
  { label: "Cómo trabajo", href: "/#como-trabajo" },
  { label: "Sobre mí", href: "/#about" },
];

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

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
            <Link href="/contacto" className={`${BUTTON_DARK} !py-2.5 !px-5`}>
              Contacto
            </Link>
          </nav>

          <button
            className="lg:hidden text-foreground cursor-pointer p-2 -mr-2"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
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
            <Link href="/contacto" onClick={() => setMobileMenuOpen(false)} className={`${BUTTON_DARK} w-full mt-3`}>
              Contacto
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
