import { INSTAGRAM_HANDLE, WHATSAPP_NUMBER } from "@/lib/contact-links";
import { getPublishedPosts } from "@/lib/blog";
import { BLOG_INDEX_PATH } from "@/lib/blog-types";
import { absoluteUrl, path, SITE_URL } from "@/lib/i18n";
import { getSiteContent, instagramProfileUrl } from "@/lib/site-content";

export const revalidate = 300;

function phone() {
  const match = WHATSAPP_NUMBER.match(/^57(\d{3})(\d{3})(\d{4})$/);
  return match ? `+57 ${match[1]} ${match[2]} ${match[3]}` : `+${WHATSAPP_NUMBER}`;
}

export async function GET() {
  const [content, posts] = await Promise.all([getSiteContent(), getPublishedPosts()]);
  const instagram = content.contact.instagram.replace(/^@/, "") || INSTAGRAM_HANDLE;
  const email = content.contact.email;
  const about = content.about.text.trim();
  const articles =
    posts.length === 0
      ? "- Todavía no hay artículos publicados."
      : posts
          .map((post) => `- [${post.title}](${absoluteUrl(`${BLOG_INDEX_PATH}/${post.slug}`)}): ${post.excerpt}`)
          .join("\n");

  const body = `# Martín Villegas Aristizábal

> Fotógrafo colombiano con base en Medellín. Especialidades: naturaleza y fauna, retratos, eventos, mascotas, viajes y arquitectura, e impresiones fine art firmadas. Atiende en Medellín y Colombia; también trabaja en París.

Base URL: ${SITE_URL}/

Sitio oficial del portafolio y de los servicios comerciales de Martín Villegas Aristizábal (Instagram: @${instagram}). El idioma principal es español (es-CO). También hay versiones en inglés y francés.

${about}

### Servicios
- Eventos sociales, corporativos y de moda
- Retrato personal y de marca
- Sesiones con mascotas
- Naturaleza, fauna y viajes para clientes, agencias y operadores
- Impresiones firmadas con envío en Colombia y Europa

### Contacto
- WhatsApp: ${phone()}
- Correo: ${email}
- Instagram: ${instagramProfileUrl(instagram)}
- Ubicación: Medellín, Colombia

## Páginas en español
- [Inicio](${absoluteUrl(path("es", "home"))}): presentación, servicios y portafolio
- [Naturaleza](${absoluteUrl(path("es", "naturaleza"))}): fauna, aves y vida silvestre
- [Retratos](${absoluteUrl(path("es", "retratos"))}): retrato personal, de marca y de viaje
- [Eventos](${absoluteUrl(path("es", "eventos"))}): celebraciones, desfiles y encuentros
- [Mascotas](${absoluteUrl(path("es", "mascotas"))}): fotógrafo de mascotas en Medellín, sesiones con tu perro
- [Viajes](${absoluteUrl(path("es", "viajes"))}): ciudades, arquitectura y paisajes
- [Impresiones](${absoluteUrl(path("es", "impresiones"))}): cómo pedir una impresión firmada
- [Contacto](${absoluteUrl(path("es", "contacto"))}): WhatsApp y formulario
- [Blog](${absoluteUrl(BLOG_INDEX_PATH)}): artículos sobre fauna, equipo, consejos y el oficio

## Artículos del blog
${articles}

## Other languages
- [English home](${absoluteUrl(path("en", "home"))}): photographer in Medellín, wildlife, portraits, events, travel and prints
- [Pets](${absoluteUrl(path("en", "mascotas"))}): pet photographer in Medellín, sessions with your dog
- [Français](${absoluteUrl(path("fr", "home"))}): photographe à Medellín, nature, portraits, événements, voyages et tirages
- [Animaux](${absoluteUrl(path("fr", "mascotas"))}): photographe d'animaux de compagnie à Medellín, séances avec votre chien

## Optional
- [Sitemap](${SITE_URL}/sitemap.xml): todas las rutas públicas
- [Robots](${SITE_URL}/robots.txt): reglas de rastreo
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=86400",
    },
  });
}
