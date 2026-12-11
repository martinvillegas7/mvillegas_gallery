import ScrollReveal from "@/components/scroll-reveal";

const STEPS = [
  { title: "Cotiza", text: "Escríbeme por WhatsApp con la fecha, el lugar y la idea. Te respondo con una propuesta." },
  { title: "Sesión", text: "Nos vemos en el lugar y hora acordados. Yo me encargo de que te sientas cómodo frente a la cámara." },
  { title: "Entrega", text: "Recibes tus fotos editadas en una galería privada, listas para descargar y compartir." },
];

export default function Steps() {
  return (
    <section id="como-trabajo" className="w-full pt-24 md:pt-36 px-4 sm:px-6 lg:px-14 scroll-mt-20">
      <div className="max-w-[1440px] mx-auto border-t border-border pt-16 md:pt-20">
        <ScrollReveal>
          <h2 className="font-serif text-4xl md:text-[56px] leading-none mb-12 md:mb-16">
            Así de <em className="italic">fácil</em>
          </h2>
        </ScrollReveal>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
          {STEPS.map((step, index) => (
            <ScrollReveal key={step.title} delay={index * 80}>
              <li className="list-none">
                <span className="font-serif italic text-5xl text-muted-foreground">{index + 1}</span>
                <h3 className="font-serif text-2xl md:text-3xl mt-3 mb-2">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed max-w-sm">{step.text}</p>
              </li>
            </ScrollReveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
