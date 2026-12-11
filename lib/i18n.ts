import type { GalleryCategory } from "@/lib/categories";

export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const SITE_URL = "https://mvillegas-gallery.vercel.app";

// Rutas de cada página en cada idioma. El español no lleva prefijo.
export const ROUTES = {
  home: { es: "/", en: "/en" },
  naturaleza: { es: "/naturaleza", en: "/en/nature" },
  retratos: { es: "/retratos", en: "/en/portraits" },
  eventos: { es: "/eventos", en: "/en/events" },
  viajes: { es: "/viajes", en: "/en/travel" },
  impresiones: { es: "/impresiones", en: "/en/prints" },
  contacto: { es: "/contacto", en: "/en/contact" },
} as const;
export type PageKey = keyof typeof ROUTES;

export function localeFromPath(pathname: string | null | undefined): Locale {
  return pathname === "/en" || pathname?.startsWith("/en/") ? "en" : "es";
}

export function path(locale: Locale, page: PageKey) {
  return ROUTES[page][locale];
}

// Ruta equivalente en el otro idioma (para el selector ES · EN).
export function translatePath(pathname: string, to: Locale): string {
  const from = localeFromPath(pathname);
  for (const page of Object.keys(ROUTES) as PageKey[]) {
    if (ROUTES[page][from] === pathname) return ROUTES[page][to];
  }
  return ROUTES.home[to];
}

// Hash de una sección del inicio, que funciona desde cualquier página.
export function homeSection(locale: Locale, id: string) {
  return `${locale === "en" ? "/en" : "/"}#${id}`;
}

const es = {
  nav: { services: "Servicios", portfolio: "Portafolio", prints: "Impresiones", about: "Sobre mí", contact: "Contacto", openMenu: "Abrir menú", closeMenu: "Cerrar menú", language: "Idioma" },
  categories: { naturaleza: "Naturaleza", retratos: "Retratos", eventos: "Eventos", viajes: "Viajes" } as Record<GalleryCategory, string>,
  logoAlt: "Martín Villegas, fotógrafo",
  meta: {
    homeTitle: "Martín Villegas · Fotógrafo de eventos, retratos y mascotas en Medellín",
    homeDescription: "Fotógrafo en Medellín: eventos sociales y corporativos, retratos personales y de marca, sesiones con mascotas, naturaleza y viajes.",
    shareTitle: "Martín Villegas · Fotógrafo en Medellín",
    shareDescription: "Eventos, retratos, mascotas, naturaleza y viajes. Medellín y París.",
    ogAlt: "Martín Villegas, fotógrafo en Medellín y París",
    siteName: "Martín Villegas Fotografía",
    ogLocale: "es_CO",
  },
  hero: {
    eyebrow: "Fotógrafo · Medellín · París",
    titleStart: "Fotógrafo de eventos, retratos y",
    titleEm: "mascotas",
    titleEnd: "en Medellín.",
    subtitle: "Fotos naturales y con estilo que cuentan tu evento o tu historia. Entrega rápida en galería privada, lista para compartir.",
    portfolio: "Ver portafolio",
    write: "Escríbeme",
  },
  services: {
    titleStart: "Lo que",
    titleEm: "fotografío",
    intro: "En Medellín y donde haga falta. Cada trabajo se ajusta a lo que necesitas.",
    seePhotos: "Ver fotos",
    items: {
      eventos: { title: "Eventos y marcas", text: "Celebraciones, lanzamientos y conferencias, y contenido con gente real para redes y catálogos. Fotos naturales, sin interrumpir lo que pasa." },
      retratos: { title: "Retrato personal y de marca", text: "Perfil profesional, emprendedores y artistas. En exteriores o en tu espacio." },
      mascotas: { title: "Sesión con tu mascota", text: "Tu perro o tu gato con toda su personalidad, en el parque o en casa." },
      naturaleza: { title: "Naturaleza y viajes", text: "Para agencias y operadores de turismo que quieren llevar fotógrafo en sus viajes: fauna, paisajes y la gente del camino." },
    },
  },
  printsBand: {
    eyebrow: "Impresiones",
    titleStart: "Lleva la naturaleza a tu",
    titleEm: "pared",
    text: "Impresiones firmadas de mis fotos de fauna y viajes. Envíos en Colombia y Europa.",
    cta: "Ver impresiones",
  },
  portfolio: { titleStart: "Portafolio", titleEm: "editorial", all: "Todos", pets: "Mascotas", filter: "Filtrar portafolio", seeAll: (label: string) => `Ver toda la galería de ${label.toLowerCase()}`, photo: (label: string, n: number) => `${label}, foto ${n}` },
  about: { title: "Sobre mí", photoAlt: "Martín Villegas, fotógrafo", instagram: "Ver mi Instagram" },
  contact: {
    eyebrow: "Contacto",
    titleStart: "¿Tienes una",
    titleEm: "fecha",
    titleEnd: "en mente?",
    line: "Escríbeme, cuadramos fecha y recibes tus fotos en una galería privada.",
    whatsapp: "Escríbeme por WhatsApp",
    formTitle: "O déjame un mensaje",
    name: "Nombre",
    namePh: "Tu nombre",
    email: "Correo",
    emailPh: "tu@correo.com",
    phone: "WhatsApp",
    optional: "(opcional)",
    phonePh: "+57 300 000 0000",
    topic: "¿Sobre qué es?",
    topics: ["Evento", "Retrato", "Mascotas", "Naturaleza y viajes", "Impresiones", "Otro"],
    message: "Mensaje",
    messagePh: "Fecha, lugar y lo que tienes en mente",
    send: "Enviar mensaje",
    sending: "Enviando…",
    sentTitle: "¡Mensaje enviado!",
    sentText: "Gracias por escribir. Te respondo pronto a tu correo.",
    sendAnother: "Enviar otro mensaje",
    error: "No se pudo enviar. Inténtalo de nuevo o escríbeme por WhatsApp.",
    openedWhatsapp: "Te abrimos WhatsApp con tu mensaje listo para enviar.",
    waGreeting: (name: string) => `Hola Martín, soy ${name}.`,
    waEmail: "Correo",
    waPhone: "WhatsApp",
  },
  whatsappDefault: "Hola Martín, vi tu página y quiero hablar contigo.",
  footer: { galleries: "Galerías", talk: "Hablemos", place: "Medellín, Colombia", whatsappLabel: "Escríbeme por WhatsApp" },
  gallery: {
    titles: { naturaleza: "Naturaleza", retratos: "Retratos", eventos: "Eventos", viajes: "Viajes y arquitectura" } as Record<GalleryCategory, string>,
    descriptions: {
      naturaleza: "Fotografías de fauna, flora y vida silvestre capturadas en su hábitat natural.",
      retratos: "Momentos especiales y miradas sinceras: personas capturadas con autenticidad y emoción.",
      eventos: "Celebraciones, desfiles y encuentros. Fotografío lo que pasa sin interrumpirlo.",
      viajes: "Ciudades, castillos y calles que encontré viajando.",
    } as Record<GalleryCategory, string>,
    all: "Todos",
    filter: "Filtrar fotografías",
    loading: "Cargando imágenes...",
    emptyFilter: "No hay fotografías con esta etiqueta.",
    empty: "Próximamente agregaremos más fotografías en esta categoría.",
    viewer: "Visor de fotografías",
    close: "Cerrar",
    prev: "Foto anterior",
    next: "Foto siguiente",
    tags: {} as Record<string, string>,
  },
  prints: {
    metaTitle: "Impresiones · Martín Villegas",
    metaDescription: "Impresiones firmadas de fotos de naturaleza y viajes de Martín Villegas. Envíos en Colombia y Europa.",
    eyebrow: "Impresiones",
    title: "Lleva una foto a tu pared.",
    intro: "Todas las fotos de la web se pueden pedir impresas y firmadas. Envíos en Colombia y Europa.",
    steps: [
      { title: "Elige la foto", text: "Cualquiera de las galerías. Guarda el enlace o haz una captura." },
      { title: "Escríbeme", text: "Dime la foto, el tamaño aproximado y la ciudad de envío." },
      { title: "La imprimo y te la envío", text: "Te mando precio y tiempo de entrega. Cada impresión va firmada." },
    ],
    order: "Pedir una impresión",
    instagram: "Escríbeme por Instagram",
    photoAlt: "Foto de naturaleza disponible como impresión",
    whatsappMessage: "Hola Martín, me interesa una impresión de una de tus fotos.",
  },
  contactPage: { metaTitle: "Contacto · Martín Villegas", metaDescription: "Escríbeme por WhatsApp o déjame un mensaje para cuadrar tu sesión de fotos en Medellín." },
};

export type Dictionary = typeof es;

const en: Dictionary = {
  nav: { services: "Services", portfolio: "Portfolio", prints: "Prints", about: "About", contact: "Contact", openMenu: "Open menu", closeMenu: "Close menu", language: "Language" },
  categories: { naturaleza: "Nature", retratos: "Portraits", eventos: "Events", viajes: "Travel" },
  logoAlt: "Martín Villegas, photographer",
  meta: {
    homeTitle: "Martín Villegas · Event, portrait and pet photographer in Medellín",
    homeDescription: "Photographer based in Medellín, Colombia: social and corporate events, personal and brand portraits, pet sessions, wildlife and travel.",
    shareTitle: "Martín Villegas · Photographer in Medellín",
    shareDescription: "Events, portraits, pets, wildlife and travel. Medellín and Paris.",
    ogAlt: "Martín Villegas, photographer in Medellín and Paris",
    siteName: "Martín Villegas Photography",
    ogLocale: "en_US",
  },
  hero: {
    eyebrow: "Photographer · Medellín · Paris",
    titleStart: "Event, portrait and",
    titleEm: "pet",
    titleEnd: "photographer in Medellín.",
    subtitle: "Natural, stylish photos that tell the story of your event or your life. Fast delivery in a private gallery, ready to share.",
    portfolio: "View portfolio",
    write: "Message me",
  },
  services: {
    titleStart: "What I",
    titleEm: "photograph",
    intro: "In Medellín and wherever you need me. Every job is shaped around what you need.",
    seePhotos: "See photos",
    items: {
      eventos: { title: "Events and brands", text: "Celebrations, launches and conferences, plus content with real people for social media and catalogs. Natural photos that never interrupt the moment." },
      retratos: { title: "Personal and brand portraits", text: "Professional profiles, entrepreneurs and artists. Outdoors or in your own space." },
      mascotas: { title: "Pet sessions", text: "Your dog or cat with all its personality, at the park or at home." },
      naturaleza: { title: "Wildlife and travel", text: "For travel agencies and tour operators who want a photographer on their trips: wildlife, landscapes and the people along the way." },
    },
  },
  printsBand: {
    eyebrow: "Prints",
    titleStart: "Bring nature to your",
    titleEm: "wall",
    text: "Signed prints of my wildlife and travel photos. Shipping within Colombia and Europe.",
    cta: "See prints",
  },
  portfolio: { titleStart: "Editorial", titleEm: "portfolio", all: "All", pets: "Pets", filter: "Filter portfolio", seeAll: (label: string) => `See the full ${label.toLowerCase()} gallery`, photo: (label: string, n: number) => `${label}, photo ${n}` },
  about: { title: "About me", photoAlt: "Martín Villegas, photographer", instagram: "See my Instagram" },
  contact: {
    eyebrow: "Contact",
    titleStart: "Have a",
    titleEm: "date",
    titleEnd: "in mind?",
    line: "Message me, we'll set a date and you'll get your photos in a private gallery.",
    whatsapp: "Message me on WhatsApp",
    formTitle: "Or leave me a message",
    name: "Name",
    namePh: "Your name",
    email: "Email",
    emailPh: "you@email.com",
    phone: "WhatsApp",
    optional: "(optional)",
    phonePh: "+1 555 000 0000",
    topic: "What is it about?",
    topics: ["Event", "Portrait", "Pets", "Wildlife and travel", "Prints", "Other"],
    message: "Message",
    messagePh: "Date, place and what you have in mind",
    send: "Send message",
    sending: "Sending…",
    sentTitle: "Message sent!",
    sentText: "Thanks for writing. I'll reply to your email soon.",
    sendAnother: "Send another message",
    error: "It couldn't be sent. Please try again or message me on WhatsApp.",
    openedWhatsapp: "We opened WhatsApp with your message ready to send.",
    waGreeting: (name: string) => `Hi Martín, this is ${name}.`,
    waEmail: "Email",
    waPhone: "WhatsApp",
  },
  whatsappDefault: "Hi Martín, I saw your website and I'd like to talk.",
  footer: { galleries: "Galleries", talk: "Let's talk", place: "Medellín, Colombia", whatsappLabel: "Message me on WhatsApp" },
  gallery: {
    titles: { naturaleza: "Nature", retratos: "Portraits", eventos: "Events", viajes: "Travel and architecture" },
    descriptions: {
      naturaleza: "Wildlife, plants and nature photographed in their natural habitat.",
      retratos: "Special moments and honest looks: people captured with authenticity and emotion.",
      eventos: "Celebrations, parades and gatherings. I photograph what happens without interrupting it.",
      viajes: "Cities, châteaux and streets I found while traveling.",
    },
    all: "All",
    filter: "Filter photos",
    loading: "Loading images...",
    emptyFilter: "No photos with this tag.",
    empty: "More photos coming soon to this category.",
    viewer: "Photo viewer",
    close: "Close",
    prev: "Previous photo",
    next: "Next photo",
    tags: { Aves: "Birds", "Mamíferos": "Mammals", Paisajes: "Landscapes", Reptiles: "Reptiles", Insectos: "Insects" },
  },
  prints: {
    metaTitle: "Prints · Martín Villegas",
    metaDescription: "Signed prints of Martín Villegas's wildlife and travel photography. Shipping within Colombia and Europe.",
    eyebrow: "Prints",
    title: "Bring a photo to your wall.",
    intro: "Every photo on this site can be ordered as a signed print. Shipping within Colombia and Europe.",
    steps: [
      { title: "Pick a photo", text: "From any gallery. Save the link or take a screenshot." },
      { title: "Message me", text: "Tell me the photo, the approximate size and the shipping city." },
      { title: "I print it and ship it", text: "I'll send you the price and delivery time. Every print is signed." },
    ],
    order: "Order a print",
    instagram: "Message me on Instagram",
    photoAlt: "Nature photo available as a print",
    whatsappMessage: "Hi Martín, I'm interested in a print of one of your photos.",
  },
  contactPage: { metaTitle: "Contact · Martín Villegas", metaDescription: "Message me on WhatsApp or leave a message to book your photo session in Medellín." },
};

export const ABOUT_TEXT_EN = `I'm Martín, a photographer with a passion for nature, portraits and travel. I love observing, waiting and capturing life in its own setting: birds in full flight, the stillness of a landscape at dawn, or that fleeting moment when an animal lets its personality show.

I'm also drawn to photographing people, freezing special moments and putting into images what is sometimes hard to put into words: a spontaneous smile, a sincere look, a gesture that says more than a thousand words.

I also cover events and travel with my camera: celebrations, parades, cities and châteaux. I look for honest images that carry emotion and stay in your memory.`;

const DICTIONARIES: Record<Locale, Dictionary> = { es, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
