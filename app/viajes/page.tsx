import Header from "@/components/header";
import Footer from "@/components/footer";
import CategoryGallery from "@/components/category-gallery";
import { listCategoryImages } from "@/lib/images";

export const revalidate = 300;

export default async function ViajesPage() {
  const photos = await listCategoryImages("viajes");

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <CategoryGallery
        title="Viajes y arquitectura"
        description="Ciudades, castillos y calles que encontré viajando."
        photos={photos}
      />
      <Footer />
    </main>
  );
}
