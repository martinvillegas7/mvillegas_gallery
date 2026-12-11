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
import { getSiteContent, textProps } from "@/lib/site-content";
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

  const tx = textProps(content, locale);
  const allPhotos = Object.values(galleries).flat();
  // Foto elegida con el lápiz para un lugar de la web, si existe.
  const chosen = (slot: string) => {
    const pathname = content.photos[slot];
    return pathname ? allPhotos.find((image) => image.pathname === pathname) ?? null : null;
  };

  // Portada del inicio: las elegidas con el lápiz; si no, las marcadas antes
  // con la casa en /admin; si no, las de siempre.
  const marked = (["eventos", "retratos", "naturaleza", "viajes"] as const).flatMap((category) =>
    galleries[category].filter((image) => image.isHome).sort((a, b) => (a.homeIndex ?? 0) - (b.homeIndex ?? 0)),
  );
  const fallback = [
    pickPhoto(galleries, "eventos", "eventos/dsc6470"),
    pickPhoto(galleries, "eventos", "eventos/dsc08074"),
    pickPhoto(galleries, "eventos", "eventos/dsc07048"),
  ].filter((image): image is GalleryImage => Boolean(image) && !marked.includes(image as GalleryImage));
  const defaults = [...marked, ...fallback];
  const heroPhotos = [1, 2, 3].map((n, index) => chosen(`hero-${n}`) ?? defaults[index] ?? null);

  // Foto de cada tarjeta de servicios: la elegida con el lápiz, o la marcada
  // antes con la estrella, o la de siempre.
  const cardPhoto = (category: "eventos" | "retratos" | "naturaleza", file: string) =>
    chosen(`card-${category}`) ?? galleries[category].find((image) => image.isHero) ?? pickPhoto(galleries, category, file);

  const s = t.services.items;
  const card = (key: keyof typeof s) => ({
    key,
    title: tx(`services.${key}.title`, s[key].title),
    text: tx(`services.${key}.text`, s[key].text),
  });
  const services: Service[] = [
    {
      ...card("eventos"),
      photo: cardPhoto("eventos", "eventos/dsc6360"),
      links: [{ label: t.services.seePhotos, href: path(locale, "eventos") }],
    },
    {
      ...card("retratos"),
      photo: cardPhoto("retratos", "retratos/1c898c8c"),
      links: [{ label: t.services.seePhotos, href: path(locale, "retratos") }],
    },
    {
      ...card("mascotas"),
      photo: chosen("card-mascotas") ?? pickPhoto(galleries, "eventos", "eventos/dsc07543"),
      links: [{ label: t.services.seePhotos, href: `${path(locale, "home")}?portafolio=mascotas#portafolio` }],
    },
    {
      ...card("naturaleza"),
      photo: cardPhoto("naturaleza", "naturaleza/20260606-dsc3560"),
      links: [
        { label: t.categories.naturaleza, href: path(locale, "naturaleza") },
        { label: t.categories.viajes, href: path(locale, "viajes") },
      ],
    },
  ];

  const printPhotos = PRINT_PICKS.map(
    (file, index) => chosen(`prints-${index + 1}`) ?? galleries.naturaleza.find((image) => image.pathname.includes(file)) ?? null,
  );

  // Fotos de cada pestaña del portafolio: las elegidas con el lápiz (en ese
  // orden) o, si no hay, las primeras de cada galería.
  const pickedList = (key: string) => {
    const list = content.lists[`portfolio-${key}`];
    if (!list) return null;
    return list
      .map((pathname) => allPhotos.find((image) => image.pathname === pathname))
      .filter((image): image is GalleryImage => Boolean(image));
  };

  // Eventos y retratos primero: es lo que se contrata en Medellín.
  const order = ["eventos", "retratos", "naturaleza", "viajes"] as const;
  const tabs: PortfolioTab[] = order.map((category) => ({
    key: category,
    label: t.categories[category],
    href: path(locale, category),
    photos: pickedList(category) ?? galleries[category].slice(0, PORTFOLIO_PER_TAB),
    curated: Boolean(content.lists[`portfolio-${category}`]),
  }));
  const pets =
    pickedList("mascotas") ??
    PETS.map((file) => galleries.eventos.find((image) => image.pathname.includes(`eventos/${file}`))).filter(
      (image): image is GalleryImage => Boolean(image),
    );
  if (pets.length > 0) {
    tabs.splice(2, 0, { key: "mascotas", label: t.portfolio.pets, href: null, photos: pets, curated: Boolean(content.lists["portfolio-mascotas"]) });
  }
  let all = pickedList("todos");
  if (!all) {
    all = [];
    for (let i = 0; all.length < 12 && i < PORTFOLIO_PER_TAB; i += 1) {
      for (const tab of tabs) {
        if (tab.key === "mascotas") continue;
        if (tab.photos[i] && all.length < 12) all.push(tab.photos[i]);
      }
    }
  }
  tabs.unshift({ key: "todos", label: t.portfolio.all, href: null, photos: all, curated: Boolean(content.lists["portfolio-todos"]) });
  await Promise.all(tabs.map(async (tab) => { tab.photos = await withSizes(tab.photos); }));

  const portfolioTitle = tx("portfolio.title", `${t.portfolio.titleStart} *${t.portfolio.titleEm}*`);

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Hero
        photos={heroPhotos}
        locale={locale}
        eyebrow={tx("hero.eyebrow", t.hero.eyebrow)}
        title={tx("hero.title", t.hero.title)}
        subtitle={tx("hero.subtitle", "")}
      />
      <Services services={services} locale={locale} title={tx("services.title", `${t.services.titleStart} *${t.services.titleEm}*`)} />
      <Suspense fallback={<PortfolioTabs tabs={tabs} title={portfolioTitle} />}>
        <PortfolioTabsFromUrl tabs={tabs} title={portfolioTitle} />
      </Suspense>
      <PrintsBand
        photos={printPhotos}
        locale={locale}
        eyebrow={tx("printsBand.eyebrow", t.printsBand.eyebrow)}
        title={tx("printsBand.title", `${t.printsBand.titleStart} *${t.printsBand.titleEm}*`)}
        text={tx("printsBand.text", t.printsBand.text)}
      />
      <Testimonials />
      <About
        title={tx("about.title", t.about.title)}
        text={tx("about.text", { es: content.about.text, en: ABOUT_TEXT_EN, fr: ABOUT_TEXT_FR }[locale])}
        instagram={content.contact.instagram}
      />
      <Footer locale={locale} />
    </main>
  );
}
