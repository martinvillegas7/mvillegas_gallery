// Número de WhatsApp de Martín en formato internacional, solo dígitos
// (p. ej. "573001234567"). Mientras esté vacío, los botones de WhatsApp
// llevan a la página de contacto.
export const WHATSAPP_NUMBER = "";

export const WHATSAPP_DEFAULT_MESSAGE =
  "Hola Martín, vi tu página y quiero cotizar una sesión.";

export function whatsappHref(message: string = WHATSAPP_DEFAULT_MESSAGE) {
  if (!WHATSAPP_NUMBER) return "/contacto";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function isExternalHref(href: string) {
  return /^https?:\/\//.test(href);
}
