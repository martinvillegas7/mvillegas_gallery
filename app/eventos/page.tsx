import Header from "@/components/header";
import Footer from "@/components/footer";
import CategoryGallery from "@/components/category-gallery";
import { listCategoryImages } from "@/lib/images";

export const revalidate = 300;

export default async function EventosPage() {
  const photos = await listCategoryImages("eventos");

  return (
    <main className="w-full overflow-hidden">
      <Header />
      <CategoryGallery
        title="Eventos"
        description="Celebraciones, desfiles y encuentros. Fotografío lo que pasa sin interrumpirlo."
        photos={photos}
      />
      <Footer />
    </main>
  );
}
