"use client";

import Link from "next/link";
import { Instagram } from "lucide-react";
import { GALLERY_CATEGORIES, GALLERY_CATEGORY_LABELS } from "@/lib/categories";
import WhatsappFloat from "@/components/whatsapp-float";

const Footer = () => {
  return (
    <footer className="w-full px-4 sm:px-6 lg:px-14">
      <div className="max-w-[1440px] mx-auto border-t border-border py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left">
          <p className="font-serif text-xl">Martín Villegas</p>
          <p className="text-muted-foreground text-sm mt-1">
            Fotógrafo en Medellín · eventos, retratos y mascotas
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8">
          {GALLERY_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/${category}`}
              className="text-muted-foreground text-sm hover:text-foreground transition-colors duration-300"
            >
              {category === "viajes" ? "Viajes" : GALLERY_CATEGORY_LABELS[category]}
            </Link>
          ))}
          <Link
            href="/prints"
            className="text-muted-foreground text-sm hover:text-foreground transition-colors duration-300"
          >
            Prints
          </Link>
          <Link
            href="/contacto"
            className="text-muted-foreground text-sm hover:text-foreground transition-colors duration-300"
          >
            Contacto
          </Link>
          <a
            href="https://instagram.com/martinvillegas_ph"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted-foreground hover:text-foreground transition-colors duration-300"
            aria-label="Instagram"
          >
            <Instagram size={18} />
          </a>
        </div>

        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()} Martín Villegas
        </p>
      </div>
      <WhatsappFloat />
    </footer>
  );
};

export default Footer;
