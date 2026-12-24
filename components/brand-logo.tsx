"use client";

import Link from "next/link";
import { useLocale } from "@/components/use-locale";
import { getDictionary, path } from "@/lib/i18n";

export default function BrandLogo() {
  const locale = useLocale();
  return (
    <Link href={path(locale, "home")} className="flex items-center gap-3 text-foreground hover:opacity-75 transition-opacity">
      <img
        src="/logo-martin-villegas.png"
        alt={getDictionary(locale).logoAlt}
        width={400}
        height={347}
        decoding="async"
        fetchPriority="low"
        className="h-11 md:h-12 w-auto"
      />
      <span className="font-serif text-xl md:text-2xl">Martín Villegas</span>
    </Link>
  );
}
