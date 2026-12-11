import Link from "next/link";

export default function BrandLogo({ light = false }: { light?: boolean }) {
  const tone = light ? "text-[#f3efe8] border-[#f3efe8]" : "text-foreground border-foreground";
  return (
    <Link href="/" className={`flex items-center gap-3 ${tone.split(" ")[0]} hover:opacity-75 transition-opacity`}>
      <span
        className={`w-10 h-10 md:w-11 md:h-11 rounded-full border ${tone} flex items-center justify-center font-serif text-[13px] tracking-[0.04em]`}
        aria-hidden="true"
      >
        MVA
      </span>
      <span className="font-serif text-xl md:text-2xl">Martín Villegas</span>
    </Link>
  );
}
