"use client";

import type React from "react";
import { useState } from "react";
import { Check } from "lucide-react";
import WhatsappButton, { BUTTON_DARK, BUTTON_LIGHT } from "@/components/whatsapp-button";
import { WEB3FORMS_ACCESS_KEY, whatsappHref } from "@/lib/contact-links";

const TOPICS = ["Evento", "Retrato", "Mascotas", "Naturaleza y viajes", "Prints", "Otro"];

const FIELD =
  "w-full px-4 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-foreground/50 focus:ring-4 focus:ring-foreground/5 transition";

type Status = "idle" | "sending" | "sent" | "whatsapp" | "error";

export default function ContactSection({ asPage = false }: { asPage?: boolean }) {
  const [status, setStatus] = useState<Status>("idle");
  const [topic, setTopic] = useState(TOPICS[0]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return;

    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    if (!WEB3FORMS_ACCESS_KEY) {
      // Sin clave del formulario todavía: el mensaje sale por WhatsApp.
      const text = `Hola Martín, soy ${name}. ${topic}: ${message}${email ? `\nCorreo: ${email}` : ""}`;
      window.open(whatsappHref(text), "_blank", "noopener,noreferrer");
      setStatus("whatsapp");
      return;
    }

    setStatus("sending");
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: `Nuevo mensaje de ${name} desde tu web (${topic})`,
          from_name: "Web Martín Villegas",
          replyto: email,
          Nombre: name,
          Correo: email,
          WhatsApp: phone || "—",
          Tema: topic,
          Mensaje: message,
        }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) throw new Error("envío fallido");
      form.reset();
      setTopic(TOPICS[0]);
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  };

  const Heading = asPage ? "h1" : "h2";

  return (
    <section
      id="contacto"
      className={`w-full px-4 sm:px-6 lg:px-14 scroll-mt-24 ${asPage ? "pt-28 md:pt-36" : "pt-24 md:pt-36"}`}
    >
      <div className="max-w-[1440px] mx-auto bg-secondary rounded-3xl p-5 sm:p-10 md:p-14 lg:p-16 grid grid-cols-1 lg:grid-cols-[5fr_6fr] gap-10 lg:gap-16">
        <div className="flex flex-col justify-center">
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-5">Contacto</p>
          <Heading className="font-serif text-4xl md:text-6xl leading-[1.02] mb-5">
            ¿Tienes una <em className="italic">fecha</em> en mente?
          </Heading>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md mb-8">
            Escríbeme, cuadramos fecha y recibes tus fotos en una galería privada.
          </p>
          <div>
            <WhatsappButton />
          </div>
        </div>

        <div className="bg-background/70 rounded-2xl p-5 md:p-8 shadow-[0_12px_40px_-24px_rgba(20,20,20,0.35)]">
          {status === "sent" ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12" role="status">
              <span className="w-14 h-14 rounded-full bg-whatsapp text-white flex items-center justify-center mb-5 shadow-[0_6px_20px_-8px_rgba(31,122,77,0.7)]">
                <Check size={26} />
              </span>
              <p className="font-serif text-3xl mb-2">¡Mensaje enviado!</p>
              <p className="text-muted-foreground mb-8">Gracias por escribir. Te respondo pronto a tu correo.</p>
              <button type="button" onClick={() => setStatus("idle")} className={`${BUTTON_LIGHT} cursor-pointer`}>
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="font-serif text-2xl">O déjame un mensaje</p>
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cf-name" className="block text-sm mb-1.5">Nombre</label>
                  <input id="cf-name" name="name" required autoComplete="name" className={FIELD} placeholder="Tu nombre" />
                </div>
                <div>
                  <label htmlFor="cf-email" className="block text-sm mb-1.5">Correo</label>
                  <input id="cf-email" name="email" type="email" required autoComplete="email" className={FIELD} placeholder="tu@correo.com" />
                </div>
              </div>
              <div>
                <label htmlFor="cf-phone" className="block text-sm mb-1.5">
                  WhatsApp <span className="text-muted-foreground">(opcional)</span>
                </label>
                <input id="cf-phone" name="phone" type="tel" autoComplete="tel" className={FIELD} placeholder="+57 300 000 0000" />
              </div>
              <fieldset>
                <legend className="block text-sm mb-2">¿Sobre qué es?</legend>
                <div className="flex flex-wrap gap-2">
                  {TOPICS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      aria-pressed={item === topic}
                      className={`px-3.5 py-1.5 rounded-full text-[13px] border transition cursor-pointer ${
                        item === topic
                          ? "bg-foreground text-background border-foreground"
                          : "bg-white border-border text-foreground/75 hover:border-foreground/40"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </fieldset>
              <div>
                <label htmlFor="cf-message" className="block text-sm mb-1.5">Mensaje</label>
                <textarea
                  id="cf-message"
                  name="message"
                  required
                  rows={4}
                  className={`${FIELD} resize-none`}
                  placeholder="Fecha, lugar y lo que tienes en mente"
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button type="submit" disabled={status === "sending"} className={`${BUTTON_DARK} cursor-pointer disabled:opacity-60 disabled:hover:translate-y-0`}>
                  {status === "sending" ? "Enviando…" : "Enviar mensaje"}
                </button>
                {status === "error" && (
                  <p className="text-sm text-[#9b2c2c]" role="alert">
                    No se pudo enviar. Inténtalo de nuevo o escríbeme por WhatsApp.
                  </p>
                )}
                {status === "whatsapp" && (
                  <p className="text-sm text-muted-foreground" role="status">
                    Te abrimos WhatsApp con tu mensaje listo para enviar.
                  </p>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
