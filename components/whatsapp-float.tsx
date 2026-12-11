import Link from "next/link";
import { WhatsappIcon } from "@/components/whatsapp-button";
import { isExternalHref, whatsappHref } from "@/lib/contact-links";

export default function WhatsappFloat() {
  const href = whatsappHref();
  const className =
    "fixed bottom-5 right-5 z-40 w-14 h-14 rounded-full bg-whatsapp text-white shadow-lg flex items-center justify-center hover:scale-105 transition-transform";
  return isExternalHref(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} aria-label="Escríbeme por WhatsApp">
      <WhatsappIcon size={28} />
    </a>
  ) : (
    <Link href={href} className={className} aria-label="Escríbeme por WhatsApp">
      <WhatsappIcon size={28} />
    </Link>
  );
}
