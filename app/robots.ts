import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/i18n";

const PRIVATE = ["/admin", "/api/"];

// Google, Bing y los rastreadores de búsqueda con IA pueden leer la web
// pública. El panel y las APIs quedan fuera.
const CRAWLERS = [
  "*",
  "Googlebot",
  "Googlebot-Image",
  "Bingbot",
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: CRAWLERS.map((userAgent) => ({
      userAgent,
      allow: "/",
      disallow: PRIVATE,
    })),
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
