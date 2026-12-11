import Header from "@/components/header";
import Hero from "@/components/hero";
import Services, { PRICE_PENDING, type Service } from "@/components/services";
import Steps from "@/components/steps";
import PortfolioTabs, { type PortfolioTab } from "@/components/portfolio-tabs";
import Testimonials from "@/components/testimonials";
import About from "@/components/about";
import FinalCta from "@/components/final-cta";
import Footer from "@/components/footer";
import { GALLERY_CATEGORY_LABELS } from "@/lib/categories";
import { listAllCategoryImages } from "@/lib/images";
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
      title: "Eventos sociales y corporativos",
      text: "Cumpleaños, lanzamientos, conferencias y celebraciones. Fotos naturales, sin interrumpir lo que pasa.",
      price: PRICE_PENDING,
      photo: pickPhoto(galleries, "eventos", "eventos/dsc6360"),
      alt: "Invitada riendo en un evento",
      message: "Hola Martín, quiero cotizar fotos para un evento.",
    },
    {
      title: "Retrato personal y de marca",
      text: "Perfil profesional, emprendedores y artistas. En exteriores o en tu espacio.",
      price: PRICE_PENDING,
      photo: pickPhoto(galleries, "retratos", "retratos/1c898c8c"),
      alt: "Retrato en blanco y negro de un bartender",
      message: "Hola Martín, quiero cotizar una sesión de retrato.",
    },
    {
      title: "Sesión con tu mascota",
      text: "Tu perro o tu gato con toda su personalidad, en el parque o en casa.",
      price: PRICE_PENDING,
      photo: pickPhoto(galleries, "eventos", "eventos/dsc07818"),
      alt: "Corgi en brazos de su dueña",
      message: "Hola Martín, quiero cotizar una sesión con mi mascota.",
    },
    {
      title: "Contenido para marcas",
      text: "Lookbooks, street style y fotos de producto con gente real para redes y catálogos.",
      price: PRICE_PENDING,
      photo: pickPhoto(galleries, "eventos", "eventos/dsc6934"),
      alt: "Mujer con blazer blanco en Paris Fashion Week",
      message: "Hola Martín, quiero cotizar contenido para mi marca.",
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
  const all: GalleryImage[] = [];
  for (let i = 0; all.length < 12 && i < PORTFOLIO_PER_TAB; i += 1) {
    for (const tab of tabs) {
      if (tab.photos[i] && all.length < 12) all.push(tab.photos[i]);
    }
  }
  tabs.unshift({ key: "todos", label: "Todos", href: null, photos: all });

  const ctaPhoto = pickPhoto(galleries, "eventos", "eventos/dsc07054");

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Hero main={heroMain} side={[heroDog, heroPortrait]} />
      <Services services={services} />
      <Steps />
      <PortfolioTabs tabs={tabs} />
      <Testimonials />
      <About text={content.about.text} instagram={content.contact.instagram} />
      <FinalCta photo={ctaPhoto} />
      <Footer />
    </main>
  );
}
