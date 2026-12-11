import { WhatsappIcon } from "@/components/whatsapp-button";
import { whatsappHref } from "@/lib/contact-links";

export default function WhatsappFloat() {
  return (
    <a
      href={whatsappHref()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbeme por WhatsApp"
      className="group fixed z-40 right-4 md:right-6 bottom-[calc(1rem+env(safe-area-inset-bottom))] md:bottom-6 flex items-center gap-2 h-14 pl-4 pr-4 rounded-full bg-whatsapp text-white shadow-[0_10px_30px_-8px_rgba(31,122,77,0.65)] hover:-translate-y-0.5 transition-all duration-300"
    >
      <WhatsappIcon size={26} />
      <span className="hidden md:group-hover:inline text-sm font-medium pr-1">Escríbeme</span>
    </a>
  );
}
