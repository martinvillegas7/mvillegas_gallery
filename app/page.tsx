import Header from "@/components/header";
import Hero from "@/components/hero";
import Selection from "@/components/selection";
import About from "@/components/about";
import Offer from "@/components/offer";
import Footer from "@/components/footer";
import { GALLERY_CATEGORIES } from "@/lib/categories";
import { listAllCategoryImages } from "@/lib/images";
import { getSiteContent } from "@/lib/site-content";
import type { GalleryImage } from "@/lib/gallery-types";

export const revalidate = 300;

// Cebra cruzando el río (naturaleza/dsc5824).
const HOME_HERO_FILES = ["naturaleza/dsc5824"];

export default async function Home() {
  const [content, galleries] = await Promise.all([
    getSiteContent(),
    listAllCategoryImages(),
  ]);

  const coverOf = (images: GalleryImage[]) =>
    images.find((image) => image.isHero) ?? images[0] ?? null;

  // Portada del inicio: una foto horizontal fuerte. Si no está, la principal
  // de Naturaleza (o de la primera serie con fotos).
  const heroPhoto =
    galleries.naturaleza.find((image) =>
      HOME_HERO_FILES.some((file) => image.pathname.includes(file)),
    ) ??
    GALLERY_CATEGORIES.map((category) => coverOf(galleries[category])).find(
      (photo) => photo !== null,
    ) ??
    null;

  const printsPhoto = coverOf(galleries.viajes) ?? coverOf(galleries.naturaleza);

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Hero
        title={content.hero.title}
        subtitle={content.hero.subtitle}
        photo={heroPhoto}
      />
      <Selection galleries={galleries} />
      <Offer printsPhoto={printsPhoto} />
      <About text={content.about.text} instagram={content.contact.instagram} />
      <Footer />
    </main>
  );
}
