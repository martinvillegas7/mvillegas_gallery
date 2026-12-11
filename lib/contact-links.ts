// Número de WhatsApp de Martín en formato internacional, solo dígitos.
export const WHATSAPP_NUMBER = "573147682070";

export const WHATSAPP_DEFAULT_MESSAGE = "Hola Martín, vi tu página y quiero hablar contigo.";

// Clave de acceso de Web3Forms (https://web3forms.com). Es pública por
// diseño: solo sirve para enviar mensajes al correo con que se creó.
// Mientras esté vacía, el formulario abre WhatsApp con el mensaje listo.
export const WEB3FORMS_ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

export const INSTAGRAM_HANDLE = "martinvillegas_ph";

export function whatsappHref(message: string = WHATSAPP_DEFAULT_MESSAGE) {
  if (!WHATSAPP_NUMBER) return "/#contacto";
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function isExternalHref(href: string) {
  return /^https?:\/\//.test(href);
}
