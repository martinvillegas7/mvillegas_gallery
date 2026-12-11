import Header from "@/components/header";
import Hero from "@/components/hero";
import Services, { type Service } from "@/components/services";
import { Suspense } from "react";
import PortfolioTabs, { PortfolioTabsFromUrl, type PortfolioTab } from "@/components/portfolio-tabs";
import Testimonials from "@/components/testimonials";
import About from "@/components/about";
import Footer from "@/components/footer";
import { GALLERY_CATEGORY_LABELS } from "@/lib/categories";
import { listAllCategoryImages } from "@/lib/images";
import { withSizes } from "@/lib/image-size";
import { getSiteContent } from "@/lib/site-content";
import { pickPhoto } from "@/lib/pick-photo";
import type { GalleryImage } from "@/lib/gallery-types";

export const revalidate = 300;

const PORTFOLIO_PER_TAB = 9;

export default async function Home() {
  const [content, galleries] = await Promise.all([
    getSiteContent(),
    listAllCategoryImages(),
  ]);

  const heroMain = pickPhoto(galleries, "eventos", "eventos/dsc6470");
  const heroDog = pickPhoto(galleries, "eventos", "eventos/dsc08074", [heroMain].filter(Boolean) as GalleryImage[]);
  const heroPortrait = pickPhoto(galleries, "eventos", "eventos/dsc07048");

  const services: Service[] = [
    {
      title: "Eventos y marcas",
      text: "Celebraciones, lanzamientos y conferencias, y contenido con gente real para redes y catálogos. Fotos naturales, sin interrumpir lo que pasa.",
      photo: pickPhoto(galleries, "eventos", "eventos/dsc6360"),
      alt: "Invitada riendo en un evento",
      links: [{ label: "Ver fotos", href: "/eventos" }],
    },
    {
      title: "Retrato personal y de marca",
      text: "Perfil profesional, emprendedores y artistas. En exteriores o en tu espacio.",
      photo: pickPhoto(galleries, "retratos", "retratos/1c898c8c"),
      alt: "Retrato en blanco y negro de un bartender",
      links: [{ label: "Ver fotos", href: "/retratos" }],
    },
    {
      title: "Sesión con tu mascota",
      text: "Tu perro o tu gato con toda su personalidad, en el parque o en casa.",
      photo: pickPhoto(galleries, "eventos", "eventos/dsc07818"),
      alt: "Corgi en brazos de su dueña",
      links: [{ label: "Ver fotos", href: "/?portafolio=mascotas#portafolio" }],
    },
    {
      title: "Naturaleza y viajes",
      text: "Para agencias y operadores de turismo que quieren llevar fotógrafo en sus viajes: fauna, paisajes y la gente del camino.",
      photo: pickPhoto(galleries, "naturaleza", "naturaleza/dsc5006"),
      alt: "Martines pescadores en una rama",
      links: [
        { label: "Naturaleza", href: "/naturaleza" },
        { label: "Viajes", href: "/viajes" },
      ],
    },
  ];

  // Eventos y retratos primero: es lo que se contrata en Medellín.
  const order = ["eventos", "retratos", "naturaleza", "viajes"] as const;
  const tabs: PortfolioTab[] = order.map((category) => ({
    key: category,
    label: category === "viajes" ? "Viajes" : GALLERY_CATEGORY_LABELS[category],
    href: `/${category}`,
    photos: galleries[category].slice(0, PORTFOLIO_PER_TAB),
  }));
  // Mascotas: los perros salchicha (y el corgi) que están en eventos.
  const PETS = ["dsc07543", "dsc08074", "dsc07695", "dsc07915", "dsc07739", "dsc07939", "dsc07773", "dsc07818"];
  const pets = PETS.map((file) => galleries.eventos.find((image) => image.pathname.includes(`eventos/${file}`)))
    .filter((image): image is GalleryImage => Boolean(image));
  if (pets.length > 0) {
    tabs.splice(2, 0, { key: "mascotas", label: "Mascotas", href: null, photos: pets });
  }
  await Promise.all(tabs.map(async (tab) => { tab.photos = await withSizes(tab.photos); }));
  const all: GalleryImage[] = [];
  for (let i = 0; all.length < 12 && i < PORTFOLIO_PER_TAB; i += 1) {
    for (const tab of tabs) {
      if (tab.key === "mascotas") continue;
      if (tab.photos[i] && all.length < 12) all.push(tab.photos[i]);
    }
  }
  tabs.unshift({ key: "todos", label: "Todos", href: null, photos: all });

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Hero main={heroMain} side={[heroDog, heroPortrait]} />
      <Services services={services} />
      <Suspense fallback={<PortfolioTabs tabs={tabs} />}>
        <PortfolioTabsFromUrl tabs={tabs} />
      </Suspense>
      <Testimonials />
      <About text={content.about.text} instagram={content.contact.instagram} />
      <Footer />
    </main>
  );
}
