"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Instagram, Menu, X } from "lucide-react";

const INSTAGRAM_URL = "https://instagram.com/martinvillegas_ph";

const navItems = [
  { label: "Naturaleza", href: "/naturaleza" },
  { label: "Retratos", href: "/retratos" },
  { label: "Eventos", href: "/eventos" },
  { label: "Viajes", href: "/viajes" },
  { label: "Prints", href: "/prints" },
  { label: "Contacto", href: "/contacto" },
];

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleNavClick = (href: string) => {
    setMobileMenuOpen(false);
    router.push(href);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20 md:h-24">
          <button
            onClick={() => handleNavClick("/")}
            className="font-serif text-2xl md:text-[30px] font-medium text-foreground hover:opacity-70 transition-opacity duration-300 cursor-pointer"
          >
            Martín Villegas
          </button>

          <nav className="hidden md:flex items-center gap-6 lg:gap-10">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className={`text-sm transition-colors duration-300 cursor-pointer pb-1 border-b ${
                  isActive(item.href)
                    ? "border-foreground text-foreground"
                    : "border-transparent text-foreground/80 hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors duration-300"
              aria-label="Instagram @martinvillegas_ph"
            >
              <Instagram size={18} />
            </a>
          </nav>

          <button
            className="md:hidden text-foreground cursor-pointer"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden pb-8 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.href}
                onClick={() => handleNavClick(item.href)}
                className={`block w-full text-left px-2 py-3 text-sm transition-colors duration-300 cursor-pointer ${
                  isActive(item.href)
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-2 py-3 text-sm text-muted-foreground hover:text-foreground transition-colors duration-300"
            >
              <Instagram size={16} /> @martinvillegas_ph
            </a>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
