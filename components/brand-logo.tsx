import Link from "next/link";

export default function BrandLogo() {
  return (
    <Link href="/" className="flex items-center gap-3 text-foreground hover:opacity-75 transition-opacity">
      <img
        src="/logo-martin-villegas.png"
        alt="Martin Villegas, fotógrafo"
        width={400}
        height={347}
        className="h-11 md:h-12 w-auto"
      />
      <span className="font-serif text-xl md:text-2xl">Martín Villegas</span>
    </Link>
  );
}
