import { Suspense } from "react";
import Header from "@/components/header";
import Hero from "@/components/hero";
import Services, { type Service } from "@/components/services";
import PrintsBand from "@/components/prints-band";
import PortfolioTabs, { PortfolioTabsFromUrl, type PortfolioTab } from "@/components/portfolio-tabs";
import Testimonials from "@/components/testimonials";
import About from "@/components/about";
import Footer from "@/components/footer";
import { listAllCategoryImages } from "@/lib/images";
import { withSizes } from "@/lib/image-size";
import { getSiteContent } from "@/lib/site-content";
import { pickPhoto } from "@/lib/pick-photo";
import { ABOUT_TEXT_EN, ABOUT_TEXT_FR, getDictionary, path, type Locale } from "@/lib/i18n";
import type { GalleryImage } from "@/lib/gallery-types";

const PORTFOLIO_PER_TAB = 9;

// Mascotas: los perros salchicha (y el corgi) que están en eventos.
const PETS = ["dsc07543", "dsc08074", "dsc07695", "dsc07915", "dsc07739", "dsc07939", "dsc07773", "dsc07818"];

// Fotos de la franja de impresiones en el inicio.
const PRINT_PICKS = ["naturaleza/dsc5324", "naturaleza/20260606-dsc3763", "naturaleza/dsc7798-edit"];

export default async function HomePage({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const [content, galleries] = await Promise.all([getSiteContent(), listAllCategoryImages()]);

  // Portada del inicio: las fotos marcadas con la casa en /admin (la primera
  // va grande). Si faltan, se completan con las de siempre.
  const marked = (["eventos", "retratos", "naturaleza", "viajes"] as const).flatMap((category) =>
    galleries[category].filter((image) => image.isHome).sort((a, b) => (a.homeIndex ?? 0) - (b.homeIndex ?? 0)),
  );
  const fallback = [
    pickPhoto(galleries, "eventos", "eventos/dsc6470"),
    pickPhoto(galleries, "eventos", "eventos/dsc08074"),
    pickPhoto(galleries, "eventos", "eventos/dsc07048"),
  ].filter((image): image is GalleryImage => Boolean(image) && !marked.includes(image as GalleryImage));
  const [heroMain = null, heroDog = null, heroPortrait = null] = [...marked, ...fallback].slice(0, 3);

  // Foto de cada tarjeta de servicios: la marcada con la estrella en /admin.
  const cardPhoto = (category: "eventos" | "retratos" | "naturaleza", file: string) =>
    galleries[category].find((image) => image.isHero) ?? pickPhoto(galleries, category, file);

  // Titular y subtítulo del panel /admin (solo en español). El título viejo
  // "Bienvenidos" se ignora.
  const adminTitle = locale === "es" && content.hero.title.trim() !== "Bienvenidos" ? content.hero.title : "";
  const adminSubtitle = locale === "es" && adminTitle ? content.hero.subtitle : "";

  const s = t.services.items;
  const services: Service[] = [
    {
      ...s.eventos,
      photo: cardPhoto("eventos", "eventos/dsc6360"),
      links: [{ label: t.services.seePhotos, href: path(locale, "eventos") }],
    },
    {
      ...s.retratos,
      photo: cardPhoto("retratos", "retratos/1c898c8c"),
      links: [{ label: t.services.seePhotos, href: path(locale, "retratos") }],
    },
    {
      ...s.mascotas,
      photo: pickPhoto(galleries, "eventos", "eventos/dsc07543"),
      links: [{ label: t.services.seePhotos, href: `${path(locale, "home")}?portafolio=mascotas#portafolio` }],
    },
    {
      ...s.naturaleza,
      photo: cardPhoto("naturaleza", "naturaleza/20260606-dsc3560"),
      links: [
        { label: t.categories.naturaleza, href: path(locale, "naturaleza") },
        { label: t.categories.viajes, href: path(locale, "viajes") },
      ],
    },
  ];

  const printPhotos = PRINT_PICKS.map((file) => galleries.naturaleza.find((image) => image.pathname.includes(file)))
    .filter((image): image is GalleryImage => Boolean(image));

  // Eventos y retratos primero: es lo que se contrata en Medellín.
  const order = ["eventos", "retratos", "naturaleza", "viajes"] as const;
  const tabs: PortfolioTab[] = order.map((category) => ({
    key: category,
    label: t.categories[category],
    href: path(locale, category),
    photos: galleries[category].slice(0, PORTFOLIO_PER_TAB),
  }));
  const pets = PETS.map((file) => galleries.eventos.find((image) => image.pathname.includes(`eventos/${file}`)))
    .filter((image): image is GalleryImage => Boolean(image));
  if (pets.length > 0) {
    tabs.splice(2, 0, { key: "mascotas", label: t.portfolio.pets, href: null, photos: pets });
  }
  await Promise.all(tabs.map(async (tab) => { tab.photos = await withSizes(tab.photos); }));
  const all: GalleryImage[] = [];
  for (let i = 0; all.length < 12 && i < PORTFOLIO_PER_TAB; i += 1) {
    for (const tab of tabs) {
      if (tab.key === "mascotas") continue;
      if (tab.photos[i] && all.length < 12) all.push(tab.photos[i]);
    }
  }
  tabs.unshift({ key: "todos", label: t.portfolio.all, href: null, photos: all });

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Hero main={heroMain} side={[heroDog, heroPortrait]} locale={locale} title={adminTitle} subtitle={adminSubtitle} />
      <Services services={services} locale={locale} />
      <Suspense fallback={<PortfolioTabs tabs={tabs} />}>
        <PortfolioTabsFromUrl tabs={tabs} />
      </Suspense>
      <PrintsBand photos={printPhotos} locale={locale} />
      <Testimonials />
      <About text={{ es: content.about.text, en: ABOUT_TEXT_EN, fr: ABOUT_TEXT_FR }[locale]} instagram={content.contact.instagram} />
      <Footer locale={locale} />
    </main>
  );
}
