import { WhatsappIcon } from "@/components/whatsapp-button";
import { whatsappHref } from "@/lib/contact-links";

// Botón flotante de WhatsApp. En celular es más pequeño y queda separado del
// borde para no tapar las fotos.
export default function WhatsappFloat({ label, message }: { label: string; message: string }) {
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="fixed z-40 right-5 bottom-[calc(1.25rem+env(safe-area-inset-bottom))] md:right-6 md:bottom-6 flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full bg-whatsapp/95 text-white shadow-[0_8px_24px_-8px_rgba(31,122,77,0.65)] ring-4 ring-background/60 hover:-translate-y-0.5 transition-all duration-300"
    >
      <span className="md:hidden"><WhatsappIcon size={22} /></span>
      <span className="hidden md:inline"><WhatsappIcon size={26} /></span>
    </a>
  );
}
