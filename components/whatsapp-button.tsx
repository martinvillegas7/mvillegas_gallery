import Link from "next/link";
import { isExternalHref, whatsappHref } from "@/lib/contact-links";

export function WhatsappIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.9-4.45 9.9-9.91A9.86 9.86 0 0 0 12.04 2Zm0 18.15h-.01a8.2 8.2 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.23 8.25-8.23a8.23 8.23 0 0 1 8.23 8.24c0 4.54-3.7 8.23-8.23 8.23Zm4.52-6.16c-.25-.12-1.47-.72-1.7-.8-.22-.09-.39-.13-.56.12-.16.25-.64.8-.78.97-.15.16-.29.18-.54.06-.25-.12-1.05-.39-1.99-1.23a7.5 7.5 0 0 1-1.38-1.71c-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.15.16-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48a.92.92 0 0 0-.66.31c-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.24 3.74.59.26 1.05.41 1.41.52.6.19 1.14.16 1.56.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.08.14-1.18-.06-.1-.22-.16-.47-.29Z" />
    </svg>
  );
}

// Estilos de botón compartidos: píldora con sombra suave.
export const BUTTON_BASE =
  "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition-all duration-300 hover:-translate-y-0.5";
export const BUTTON_DARK = `${BUTTON_BASE} bg-foreground text-background shadow-[0_6px_20px_-8px_rgba(20,20,20,0.55)] hover:shadow-[0_10px_24px_-8px_rgba(20,20,20,0.6)]`;
export const BUTTON_LIGHT = `${BUTTON_BASE} bg-white/70 text-foreground border border-foreground/15 shadow-[0_4px_16px_-8px_rgba(20,20,20,0.25)] hover:bg-white hover:shadow-[0_8px_22px_-8px_rgba(20,20,20,0.3)]`;
export const BUTTON_WHATSAPP = `${BUTTON_BASE} bg-whatsapp text-white shadow-[0_6px_20px_-8px_rgba(31,122,77,0.7)] hover:shadow-[0_10px_24px_-8px_rgba(31,122,77,0.75)]`;

type WhatsappButtonProps = {
  label?: string;
  message?: string;
  variant?: "whatsapp" | "light";
  className?: string;
};

export default function WhatsappButton({
  label = "Escríbeme por WhatsApp",
  message,
  variant = "whatsapp",
  className = "",
}: WhatsappButtonProps) {
  const href = whatsappHref(message);
  const classes = `${variant === "whatsapp" ? BUTTON_WHATSAPP : BUTTON_LIGHT} ${className}`;
  return isExternalHref(href) ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
      <WhatsappIcon /> {label}
    </a>
  ) : (
    <Link href={href} className={classes}>
      <WhatsappIcon /> {label}
    </Link>
  );
}
