import Link from "next/link";
import { Instagram } from "lucide-react";
import { instagramProfileUrl } from "@/lib/site-content-types";

type ContactCtaProps = {
  instagram: string;
};

const ContactCta = ({ instagram }: ContactCtaProps) => {
  const handle = instagram.replace(/^@/, "");

  return (
    <section
      id="agenda"
      className="w-full py-20 md:py-28 px-4 sm:px-6 lg:px-8 border-t border-border"
    >
      <div className="max-w-3xl mx-auto text-center">
        <h2 className="font-serif text-4xl md:text-5xl font-bold mb-5 tracking-tight">
          ¿Hablamos?
        </h2>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-10 text-balance">
          Retratos, eventos, mascotas o una copia impresa de alguna foto.
          Cuéntame qué tienes en mente.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/contacto"
            className="px-10 py-3 bg-foreground text-background font-serif text-sm rounded-full hover:opacity-85 transition-opacity duration-300"
          >
            Agenda o cotiza
          </Link>
          <a
            href={instagramProfileUrl(handle)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-8 py-3 border border-foreground font-serif text-sm rounded-full hover:bg-foreground hover:text-background transition-colors duration-300"
          >
            <Instagram size={16} /> @{handle}
          </a>
        </div>
      </div>
    </section>
  );
};

export default ContactCta;
