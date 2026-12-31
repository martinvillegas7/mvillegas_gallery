import type { GalleryCategory } from "@/lib/categories";

export const LOCALES = ["es", "en", "fr"] as const;
export type Locale = (typeof LOCALES)[number];

export const SITE_URL = "https://mvillegas-gallery.vercel.app";

export const HTML_LANG: Record<Locale, string> = {
  es: "es-CO",
  en: "en",
  fr: "fr",
};

export function absoluteUrl(pathname: string) {
  if (!pathname || pathname === "/") return SITE_URL;
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}

// Rutas de cada página en cada idioma. El español no lleva prefijo.
export const ROUTES = {
  home: { es: "/", en: "/en", fr: "/fr" },
  naturaleza: { es: "/naturaleza", en: "/en/nature", fr: "/fr/nature" },
  retratos: { es: "/retratos", en: "/en/portraits", fr: "/fr/portraits" },
  eventos: { es: "/eventos", en: "/en/events", fr: "/fr/evenements" },
  viajes: { es: "/viajes", en: "/en/travel", fr: "/fr/voyages" },
  mascotas: { es: "/mascotas", en: "/en/pets", fr: "/fr/animaux" },
  impresiones: { es: "/impresiones", en: "/en/prints", fr: "/fr/tirages" },
  contacto: { es: "/contacto", en: "/en/contact", fr: "/fr/contact" },
} as const;
export type PageKey = keyof typeof ROUTES;

export function localeFromPath(pathname: string | null | undefined): Locale {
  for (const locale of ["en", "fr"] as const) {
    if (pathname === `/${locale}` || pathname?.startsWith(`/${locale}/`)) return locale;
  }
  return "es";
}

export function path(locale: Locale, page: PageKey) {
  return ROUTES[page][locale];
}

// Ruta equivalente en otro idioma (para el selector de idioma).
export function translatePath(pathname: string, to: Locale): string {
  const from = localeFromPath(pathname);
  for (const page of Object.keys(ROUTES) as PageKey[]) {
    if (ROUTES[page][from] === pathname) return ROUTES[page][to];
  }
  // El blog se publica en español; al cambiar de idioma se queda en /blog.
  if (pathname === "/blog" || pathname.startsWith("/blog/")) return pathname;
  return ROUTES.home[to];
}

// Hash de una sección del inicio, que funciona desde cualquier página.
export function homeSection(locale: Locale, id: string) {
  return `${ROUTES.home[locale]}#${id}`;
}

const es = {
  nav: { services: "Servicios", portfolio: "Portafolio", prints: "Impresiones", blog: "Blog", about: "Sobre mí", contact: "Contacto", openMenu: "Abrir menú", closeMenu: "Cerrar menú", language: "Idioma", main: "Principal" },
  skipToContent: "Saltar al contenido",
  categories: { naturaleza: "Naturaleza", retratos: "Retratos", eventos: "Eventos", viajes: "Viajes" } as Record<GalleryCategory, string>,
  logoAlt: "Martín Villegas, fotógrafo",
  meta: {
    homeTitle: "Martín Villegas · Fotógrafo en Medellín | Naturaleza, retratos y eventos",
    homeDescription: "Fotógrafo en Medellín, Colombia: naturaleza y fauna, retratos, eventos, mascotas, viajes e impresiones fine art firmadas.",
    shareTitle: "Martín Villegas · Fotógrafo en Medellín",
    shareDescription: "Eventos, retratos, mascotas, naturaleza y viajes. Medellín y París.",
    ogAlt: "Martín Villegas, fotógrafo en Medellín y París",
    siteName: "Martín Villegas Fotografía",
    ogLocale: "es_CO",
  },
  hero: {
    eyebrow: "Fotógrafo · Medellín · París",
    title: "Fotógrafo de eventos, retratos, naturaleza y mascotas en Medellín.",
    portfolio: "Ver portafolio",
    write: "Escríbeme",
  },
  services: {
    titleStart: "Lo que",
    titleEm: "fotografío",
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
    metaTitles: {
      naturaleza: "Fotografía de naturaleza y fauna · Martín Villegas",
      retratos: "Retratos fotográficos en Medellín · Martín Villegas",
      eventos: "Fotógrafo de eventos en Medellín · Martín Villegas",
      viajes: "Viajes y arquitectura · Martín Villegas",
    } as Record<GalleryCategory, string>,
    metaDescriptions: {
      naturaleza: "Galería de fauna, aves y vida silvestre de Martín Villegas, fotógrafo en Medellín. Naturaleza para proyectos, clientes e impresiones firmadas.",
      retratos: "Retratos personales, de marca y de viaje. Fotógrafo en Medellín: miradas honestas para personas, artistas y profesionales.",
      eventos: "Cobertura de eventos sociales, corporativos y de moda. Martín Villegas, fotógrafo en Medellín y París.",
      viajes: "Ciudades, palacios y paisajes de viaje. Fotografía de arquitectura y destinos por Martín Villegas, con base en Medellín.",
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
    metaTitle: "Impresiones fine art firmadas · Martín Villegas",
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
  contactPage: { metaTitle: "Contacto · Fotógrafo en Medellín · Martín Villegas", metaDescription: "Escríbeme por WhatsApp o déjame un mensaje para cuadrar tu sesión de fotos en Medellín." },
  pets: {
    metaTitle: "Fotógrafo de mascotas en Medellín · Martín Villegas",
    metaDescription: "Fotógrafo de mascotas en Medellín: sesiones con tu perro en el parque o en casa. Fotos naturales, sin poses forzadas.",
    title: "Mascotas",
    heading: "Fotógrafo de mascotas en Medellín",
    description: "Sesiones con tu perro en Medellín. Busco su carácter, su ritmo y los gestos de siempre, en el parque o en casa.",
    sessionTitle: "Cómo es la sesión",
    steps: [
      { title: "Contacto", text: "Me escribes por WhatsApp o el formulario. Me cuentas quién es tu perro, qué te gustaría recordar y en qué zona de Medellín te queda mejor." },
      { title: "Planeación", text: "Cuadramos fecha, hora y lugar. Hablamos del temperamento, de si viene alguien de la familia y de lo que conviene llevar: agua, premios o un juguete." },
      { title: "Sesión", text: "Nos vemos en el parque o en casa. Dejo que el perro explore, juego con él y fotografío lo que va pasando, sin prisas ni poses forzadas." },
      { title: "Entrega", text: "Recibes las fotos editadas en una galería privada, listas para descargar y compartir." },
    ],
    whatsapp: "Escríbeme por WhatsApp",
    whatsappMessage: "Hola Martín, quiero una sesión de fotos con mi mascota.",
    serviceName: "Sesión de fotos con mascotas en Medellín",
    serviceType: "Fotografía de mascotas",
  },
};

export type Dictionary = typeof es;

const en: Dictionary = {
  nav: { services: "Services", portfolio: "Portfolio", prints: "Prints", blog: "Blog", about: "About", contact: "Contact", openMenu: "Open menu", closeMenu: "Close menu", language: "Language", main: "Main" },
  skipToContent: "Skip to content",
  categories: { naturaleza: "Nature", retratos: "Portraits", eventos: "Events", viajes: "Travel" },
  logoAlt: "Martín Villegas, photographer",
  meta: {
    homeTitle: "Martín Villegas · Photographer in Medellín | Wildlife, portraits and events",
    homeDescription: "Photographer based in Medellín, Colombia: wildlife and nature, portraits, events, pets, travel and signed fine art prints.",
    shareTitle: "Martín Villegas · Photographer in Medellín",
    shareDescription: "Events, portraits, pets, wildlife and travel. Medellín and Paris.",
    ogAlt: "Martín Villegas, photographer in Medellín and Paris",
    siteName: "Martín Villegas Photography",
    ogLocale: "en_US",
  },
  hero: {
    eyebrow: "Photographer · Medellín · Paris",
    title: "Event, portrait, nature and pet photographer in Medellín.",
    portfolio: "View portfolio",
    write: "Message me",
  },
  services: {
    titleStart: "What I",
    titleEm: "photograph",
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
    metaTitles: {
      naturaleza: "Wildlife and nature photography · Martín Villegas",
      retratos: "Portrait photography in Medellín · Martín Villegas",
      eventos: "Event photographer in Medellín · Martín Villegas",
      viajes: "Travel and architecture · Martín Villegas",
    },
    metaDescriptions: {
      naturaleza: "Wildlife, bird and nature gallery by Martín Villegas, photographer in Medellín. Images for clients, projects and signed prints.",
      retratos: "Personal, brand and travel portraits. Photographer in Medellín, Colombia: honest looks for people, artists and professionals.",
      eventos: "Social, corporate and fashion event coverage. Martín Villegas, photographer in Medellín and Paris.",
      viajes: "Cities, palaces and travel landscapes. Architecture and destination photography by Martín Villegas, based in Medellín.",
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
    metaTitle: "Signed fine art prints · Martín Villegas",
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
  contactPage: { metaTitle: "Contact · Photographer in Medellín · Martín Villegas", metaDescription: "Message me on WhatsApp or leave a message to book your photo session in Medellín." },
  pets: {
    metaTitle: "Pet photographer in Medellín · Martín Villegas",
    metaDescription: "Pet photographer in Medellín: sessions with your dog at the park or at home. Natural photos, without forced poses.",
    title: "Pets",
    heading: "Pet photographer in Medellín",
    description: "Sessions with your dog in Medellín. I look for character, pace and the everyday gestures, at the park or at home.",
    sessionTitle: "How the session works",
    steps: [
      { title: "Contact", text: "Message me on WhatsApp or through the form. Tell me about your dog, what you would like to remember and which part of Medellín works best." },
      { title: "Planning", text: "We set a date, time and place. We talk about temperament, whether someone from the family will come, and what to bring: water, treats or a toy." },
      { title: "Session", text: "We meet at the park or at home. I let the dog explore, play along and photograph what happens, without rush or forced poses." },
      { title: "Delivery", text: "You receive the edited photos in a private gallery, ready to download and share." },
    ],
    whatsapp: "Message me on WhatsApp",
    whatsappMessage: "Hi Martín, I would like a photo session with my pet.",
    serviceName: "Pet photo session in Medellín",
    serviceType: "Pet photography",
  },
};

const fr: Dictionary = {
  nav: { services: "Services", portfolio: "Portfolio", prints: "Tirages", blog: "Blog", about: "À propos", contact: "Contact", openMenu: "Ouvrir le menu", closeMenu: "Fermer le menu", language: "Langue", main: "Principal" },
  skipToContent: "Aller au contenu",
  categories: { naturaleza: "Nature", retratos: "Portraits", eventos: "Événements", viajes: "Voyages" },
  logoAlt: "Martín Villegas, photographe",
  meta: {
    homeTitle: "Martín Villegas · Photographe à Medellín | Nature, portraits et événements",
    homeDescription: "Photographe à Medellín, en Colombie : nature et faune, portraits, événements, animaux, voyages et tirages d'art signés.",
    shareTitle: "Martín Villegas · Photographe à Medellín",
    shareDescription: "Événements, portraits, animaux, nature et voyages. Medellín et Paris.",
    ogAlt: "Martín Villegas, photographe à Medellín et à Paris",
    siteName: "Martín Villegas Photographie",
    ogLocale: "fr_FR",
  },
  hero: {
    eyebrow: "Photographe · Medellín · Paris",
    title: "Photographe d'événements, de portraits, de nature et d'animaux à Medellín.",
    portfolio: "Voir le portfolio",
    write: "M'écrire",
  },
  services: {
    titleStart: "Ce que je",
    titleEm: "photographie",
    seePhotos: "Voir les photos",
    items: {
      eventos: { title: "Événements et marques", text: "Fêtes, lancements et conférences, et du contenu avec de vraies personnes pour les réseaux et les catalogues. Des photos naturelles, sans interrompre le moment." },
      retratos: { title: "Portrait personnel et de marque", text: "Profils professionnels, entrepreneurs et artistes. En extérieur ou chez vous." },
      mascotas: { title: "Séance avec votre animal", text: "Votre chien ou votre chat avec toute sa personnalité, au parc ou à la maison." },
      naturaleza: { title: "Nature et voyages", text: "Pour les agences et les voyagistes qui veulent un photographe pendant leurs voyages : faune, paysages et les gens rencontrés en chemin." },
    },
  },
  printsBand: {
    eyebrow: "Tirages",
    titleStart: "La nature sur votre",
    titleEm: "mur",
    text: "Tirages signés de mes photos de faune et de voyage. Livraison en Colombie et en Europe.",
    cta: "Voir les tirages",
  },
  portfolio: { titleStart: "Portfolio", titleEm: "éditorial", all: "Tout", pets: "Animaux", filter: "Filtrer le portfolio", seeAll: (label: string) => `Voir toute la galerie ${label.toLowerCase()}`, photo: (label: string, n: number) => `${label}, photo ${n}` },
  about: { title: "À propos", photoAlt: "Martín Villegas, photographe", instagram: "Voir mon Instagram" },
  contact: {
    eyebrow: "Contact",
    titleStart: "Vous avez une",
    titleEm: "date",
    titleEnd: "en tête ?",
    line: "Écrivez-moi, on fixe une date et vous recevez vos photos dans une galerie privée.",
    whatsapp: "M'écrire sur WhatsApp",
    formTitle: "Ou laissez-moi un message",
    name: "Nom",
    namePh: "Votre nom",
    email: "E-mail",
    emailPh: "vous@email.com",
    phone: "WhatsApp",
    optional: "(facultatif)",
    phonePh: "+33 6 00 00 00 00",
    topic: "C'est à quel sujet ?",
    topics: ["Événement", "Portrait", "Animaux", "Nature et voyages", "Tirages", "Autre"],
    message: "Message",
    messagePh: "Date, lieu et ce que vous avez en tête",
    send: "Envoyer le message",
    sending: "Envoi…",
    sentTitle: "Message envoyé !",
    sentText: "Merci de m'avoir écrit. Je vous réponds très vite par e-mail.",
    sendAnother: "Envoyer un autre message",
    error: "Le message n'a pas pu être envoyé. Réessayez ou écrivez-moi sur WhatsApp.",
    openedWhatsapp: "WhatsApp s'est ouvert avec votre message prêt à envoyer.",
    waGreeting: (name: string) => `Bonjour Martín, je suis ${name}.`,
    waEmail: "E-mail",
    waPhone: "WhatsApp",
  },
  whatsappDefault: "Bonjour Martín, j'ai vu votre site et j'aimerais vous parler.",
  footer: { galleries: "Galeries", talk: "Parlons-en", place: "Medellín, Colombie", whatsappLabel: "M'écrire sur WhatsApp" },
  gallery: {
    titles: { naturaleza: "Nature", retratos: "Portraits", eventos: "Événements", viajes: "Voyages et architecture" },
    descriptions: {
      naturaleza: "Faune, flore et vie sauvage photographiées dans leur milieu naturel.",
      retratos: "Moments forts et regards sincères : des personnes saisies avec authenticité et émotion.",
      eventos: "Fêtes, défilés et rencontres. Je photographie ce qui se passe sans l'interrompre.",
      viajes: "Villes, châteaux et rues découverts en voyage.",
    },
    metaTitles: {
      naturaleza: "Photographie de nature et de faune · Martín Villegas",
      retratos: "Portraits photographiques à Medellín · Martín Villegas",
      eventos: "Photographe d'événements à Medellín · Martín Villegas",
      viajes: "Voyages et architecture · Martín Villegas",
    },
    metaDescriptions: {
      naturaleza: "Galerie de faune, d'oiseaux et de nature de Martín Villegas, photographe à Medellín. Images pour clients, projets et tirages signés.",
      retratos: "Portraits personnels, de marque et de voyage. Photographe à Medellín : des regards sincères pour particuliers, artistes et professionnels.",
      eventos: "Couverture d'événements privés, d'entreprise et de mode. Martín Villegas, photographe à Medellín et à Paris.",
      viajes: "Villes, palais et paysages de voyage. Photographie d'architecture et de destinations par Martín Villegas, basé à Medellín.",
    },
    all: "Tout",
    filter: "Filtrer les photos",
    loading: "Chargement des images...",
    emptyFilter: "Aucune photo avec ce mot-clé.",
    empty: "D'autres photos arrivent bientôt dans cette catégorie.",
    viewer: "Visionneuse de photos",
    close: "Fermer",
    prev: "Photo précédente",
    next: "Photo suivante",
    tags: { Aves: "Oiseaux", "Mamíferos": "Mammifères", Paisajes: "Paysages", Reptiles: "Reptiles", Insectos: "Insectes" },
  },
  prints: {
    metaTitle: "Tirages d'art signés · Martín Villegas",
    metaDescription: "Tirages signés des photos de nature et de voyage de Martín Villegas. Livraison en Colombie et en Europe.",
    eyebrow: "Tirages",
    title: "Une photo sur votre mur.",
    intro: "Toutes les photos du site peuvent être commandées en tirage signé. Livraison en Colombie et en Europe.",
    steps: [
      { title: "Choisissez la photo", text: "Dans n'importe quelle galerie. Gardez le lien ou faites une capture d'écran." },
      { title: "Écrivez-moi", text: "Dites-moi la photo, le format approximatif et la ville de livraison." },
      { title: "Je l'imprime et je l'envoie", text: "Je vous indique le prix et le délai. Chaque tirage est signé." },
    ],
    order: "Commander un tirage",
    instagram: "M'écrire sur Instagram",
    photoAlt: "Photo de nature disponible en tirage",
    whatsappMessage: "Bonjour Martín, je suis intéressé(e) par un tirage d'une de vos photos.",
  },
  contactPage: { metaTitle: "Contact · Photographe à Medellín · Martín Villegas", metaDescription: "Écrivez-moi sur WhatsApp ou laissez-moi un message pour organiser votre séance photo à Medellín." },
  pets: {
    metaTitle: "Photographe d'animaux de compagnie à Medellín · Martín Villegas",
    metaDescription: "Photographe d'animaux de compagnie à Medellín : séances avec votre chien au parc ou à la maison. Des photos naturelles, sans poses forcées.",
    title: "Animaux",
    heading: "Photographe d'animaux de compagnie à Medellín",
    description: "Séances avec votre chien à Medellín. Je cherche son caractère, son rythme et les gestes du quotidien, au parc ou à la maison.",
    sessionTitle: "Comment se passe la séance",
    steps: [
      { title: "Contact", text: "Écrivez-moi sur WhatsApp ou via le formulaire. Parlez-moi de votre chien, de ce que vous aimeriez garder en photo et du quartier de Medellín qui vous convient." },
      { title: "Préparation", text: "Nous fixons la date, l'heure et le lieu. Nous parlons du caractère, de la présence éventuelle de la famille et de ce qu'il faut apporter : de l'eau, des friandises ou un jouet." },
      { title: "Séance", text: "Nous nous retrouvons au parc ou à la maison. Je laisse le chien explorer, je joue avec lui et je photographie ce qui se passe, sans hâte ni poses forcées." },
      { title: "Livraison", text: "Vous recevez les photos retouchées dans une galerie privée, prêtes à télécharger et à partager." },
    ],
    whatsapp: "M'écrire sur WhatsApp",
    whatsappMessage: "Bonjour Martín, je voudrais une séance photo avec mon animal.",
    serviceName: "Séance photo avec animaux de compagnie à Medellín",
    serviceType: "Photographie d'animaux de compagnie",
  },
};

export const ABOUT_TEXT_EN = `I'm Martín, a photographer with a passion for nature, portraits and travel. I love observing, waiting and capturing life in its own setting: birds in full flight, the stillness of a landscape at dawn, or that fleeting moment when an animal lets its personality show.

I'm also drawn to photographing people, freezing special moments and putting into images what is sometimes hard to put into words: a spontaneous smile, a sincere look, a gesture that says more than a thousand words.

I also cover events and travel with my camera: celebrations, parades, cities and châteaux. I look for honest images that carry emotion and stay in your memory.`;

export const ABOUT_TEXT_FR = `Je suis Martín, photographe passionné de nature, de portraits et de voyages. J'aime observer, attendre et saisir la vie dans son propre décor : des oiseaux en plein vol, le calme d'un paysage à l'aube ou cet instant fugace où un animal laisse voir sa personnalité.

J'aime aussi photographier les gens, figer des moments importants et mettre en images ce qui est parfois difficile à dire avec des mots : un sourire spontané, un regard sincère, un geste qui en dit plus que mille mots.

Je couvre aussi des événements et des voyages avec mon appareil : fêtes, défilés, villes et châteaux. Je cherche des images honnêtes, qui transmettent une émotion et restent en mémoire.`;

const DICTIONARIES: Record<Locale, Dictionary> = { es, en, fr };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
