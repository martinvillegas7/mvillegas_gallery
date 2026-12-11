import ScrollReveal from "@/components/scroll-reveal";

// Martín aún no tiene opiniones de clientes para publicar. Mientras la lista
// esté vacía, la sección no se muestra en la web publicada; en las vistas
// previas se ve con espacios "por llenar" para revisar el diseño.
const TESTIMONIALS: { quote: string; name: string; context: string }[] = [];

const PLACEHOLDERS = [
  { quote: "Aquí va lo que dice un cliente real sobre trabajar contigo.", name: "Nombre", context: "Evento" },
  { quote: "Aquí va lo que dice un cliente real sobre trabajar contigo.", name: "Nombre", context: "Retrato" },
  { quote: "Aquí va lo que dice un cliente real sobre trabajar contigo.", name: "Nombre", context: "Mascotas" },
];

// Sección escondida hasta tener opiniones reales: cambiar a true para mostrarla.
const SHOW_TESTIMONIALS = false;

export default function Testimonials() {
  if (!SHOW_TESTIMONIALS) return null;
  const isPreview = process.env.VERCEL_ENV !== "production";
  const items = TESTIMONIALS.length > 0 ? TESTIMONIALS : isPreview ? PLACEHOLDERS : [];
  if (items.length === 0) return null;
  const placeholder = TESTIMONIALS.length === 0;

  return (
    <section className="w-full mt-24 md:mt-36 bg-[#141414] text-[#f3efe8] px-4 sm:px-6 lg:px-14 py-20 md:py-28">
      <div className="max-w-[1440px] mx-auto">
        <ScrollReveal>
          <h2 className="font-serif text-4xl md:text-[56px] leading-none mb-12 md:mb-16">
            Lo que dicen mis <em className="italic">clientes</em>
          </h2>
        </ScrollReveal>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {items.map((item, index) => (
            <ScrollReveal key={index} delay={index * 80}>
              <figure>
                <blockquote className="font-serif italic text-2xl leading-snug mb-5">
                  “{item.quote}”
                </blockquote>
                <figcaption className="text-xs uppercase tracking-[0.2em] text-[#b9b0a3]">
                  {item.name} · {item.context}
                  {placeholder && (
                    <span className="ml-2 px-1.5 py-0.5 bg-[#f1dc8f] text-[#141414] normal-case tracking-normal">
                      por llenar
                    </span>
                  )}
                </figcaption>
              </figure>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
