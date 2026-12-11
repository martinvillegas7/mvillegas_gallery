import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Contacto · Martín Villegas",
  description: "Escríbeme por WhatsApp o déjame un mensaje para cuadrar tu sesión de fotos en Medellín.",
};

export default function ContactoPage() {
  return (
    <main className="w-full overflow-hidden">
      <Header />
      <Footer contactAsPage />
    </main>
  );
}
