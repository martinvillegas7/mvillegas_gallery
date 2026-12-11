export type ExtraSocial = {
  name: string;
  url: string;
};

export type SiteContent = {
  hero: {
    title: string;
    subtitle: string;
  };
  about: {
    text: string;
  };
  contact: {
    email: string;
    instagram: string;
    extraSocials: ExtraSocial[];
  };
  // Textos cambiados con el lápiz en modo edición. Clave "idioma:texto",
  // p. ej. "es:hero.title". Si no está, se usa el texto de lib/i18n.ts.
  texts: Record<string, string>;
  // Fotos elegidas con el lápiz. Clave = lugar de la web (p. ej. "hero-1",
  // "card-eventos"); valor = pathname de la foto en el Blob.
  photos: Record<string, string>;
  // Listas de fotos elegidas con el lápiz (p. ej. "portfolio-todos"), en orden.
  lists: Record<string, string[]>;
  updatedAt: number;
};

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    title: "Fotografía de naturaleza, personas y viajes.",
    subtitle:
      "Soy Martín, fotógrafo colombiano. Viajo buscando animales, lugares y gente que vale la pena recordar.",
  },
  about: {
    text: `Soy Martín, fotógrafo apasionado por la naturaleza, los retratos y los viajes. Me fascina observar, esperar y capturar la vida en su entorno: aves en pleno vuelo, la quietud de un paisaje al amanecer o ese instante fugaz en que un animal deja entrever su personalidad.

También me mueve retratar a las personas, congelar momentos especiales y plasmar en imágenes lo que a veces cuesta poner en palabras: una sonrisa espontánea, una mirada sincera, un gesto que dice más que mil palabras.

También cubro eventos y viajo con la cámara: celebraciones, desfiles, ciudades y castillos. Busco imágenes honestas que transmitan emoción y permanezcan en el recuerdo.`,
  },
  contact: {
    email: "mvillegasgallery@gmail.com",
    instagram: "martinvillegas_ph",
    extraSocials: [],
  },
  texts: {},
  photos: {},
  lists: {},
  updatedAt: 0,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback: string): string {
  return typeof value === "string" ? value : fallback;
}

function parseExtraSocials(value: unknown): ExtraSocial[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    if (!isRecord(item)) {
      return [];
    }

    const name = asString(item.name, "").trim();
    const url = asString(item.url, "").trim();

    if (!name || !url) {
      return [];
    }

    return [{ name, url }];
  });
}

export function mergeSiteContent(raw: unknown): SiteContent {
  const data = isRecord(raw) ? raw : {};
  const hero = isRecord(data.hero) ? data.hero : {};
  const about = isRecord(data.about) ? data.about : {};
  const contact = isRecord(data.contact) ? data.contact : {};

  return {
    hero: {
      title: asString(hero.title, DEFAULT_SITE_CONTENT.hero.title),
      subtitle: asString(hero.subtitle, DEFAULT_SITE_CONTENT.hero.subtitle),
    },
    about: {
      text: asString(about.text, DEFAULT_SITE_CONTENT.about.text),
    },
    contact: {
      email: asString(contact.email, DEFAULT_SITE_CONTENT.contact.email),
      instagram: asString(
        contact.instagram,
        DEFAULT_SITE_CONTENT.contact.instagram,
      ),
      extraSocials: parseExtraSocials(contact.extraSocials),
    },
    texts: parseStringMap(data.texts),
    photos: parseStringMap(data.photos),
    lists: parseListMap(data.lists),
    updatedAt: typeof data.updatedAt === "number" ? data.updatedAt : 0,
  };
}

function parseListMap(value: unknown): Record<string, string[]> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).flatMap(([key, list]) =>
      Array.isArray(list) ? [[key, list.filter((item): item is string => typeof item === "string")]] : [],
    ),
  );
}

function parseStringMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
}

// Texto de la web con lo cambiado en modo edición encima.
export function siteText(content: Pick<SiteContent, "texts">, locale: string, id: string, fallback: string): string {
  return content.texts[`${locale}:${id}`] ?? fallback;
}

export function instagramProfileUrl(username: string): string {
  const trimmed = username.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  const handle = trimmed.replace(/^@/, "");
  return `https://instagram.com/${handle}`;
}

// Props para <EditableText>: el texto actual (con los cambios del modo
// edición) y el original de la web.
export function textProps(content: Pick<SiteContent, "texts">, locale: string) {
  return (id: string, original: string) => ({
    id,
    locale,
    original,
    value: siteText(content, locale, id, original),
  });
}

export type TextProps = ReturnType<ReturnType<typeof textProps>>;
