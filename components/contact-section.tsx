"use client";

import type React from "react";
import { useState } from "react";
import { Check } from "lucide-react";
import WhatsappButton, { BUTTON_DARK, BUTTON_LIGHT } from "@/components/whatsapp-button";
import { WEB3FORMS_ACCESS_KEY, whatsappHref } from "@/lib/contact-links";
import { getDictionary, type Locale } from "@/lib/i18n";

const FIELD =
  "w-full px-4 py-3 bg-white border border-border rounded-xl text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:border-foreground/50 focus:ring-4 focus:ring-foreground/5 transition";

type Status = "idle" | "sending" | "sent" | "whatsapp" | "error";

export default function ContactSection({ asPage = false, locale }: { asPage?: boolean; locale: Locale }) {
  const t = getDictionary(locale).contact;
  const TOPICS = t.topics;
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
      const text = [
        `${t.waGreeting(name)} ${topic}: ${message}`,
        email ? `${t.waEmail}: ${email}` : "",
        phone ? `${t.waPhone}: ${phone}` : "",
      ].filter(Boolean).join("\n");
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
          subject: `Nuevo mensaje de ${name} desde tu web (${topic}${{ es: "", en: ", en inglés", fr: ", en francés" }[locale]})`,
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
          <p className="text-xs uppercase tracking-[0.28em] text-muted-foreground mb-5">{t.eyebrow}</p>
          <Heading className="font-serif text-4xl md:text-6xl leading-[1.02] mb-5">
            {t.titleStart} <em className="italic">{t.titleEm}</em> {t.titleEnd}
          </Heading>
          <p className="text-muted-foreground text-lg leading-relaxed max-w-md mb-8">
            {t.line}
          </p>
          <div>
            <WhatsappButton label={t.whatsapp} message={getDictionary(locale).whatsappDefault} />
          </div>
        </div>

        <div className="bg-background/70 rounded-2xl p-5 md:p-8 shadow-[0_12px_40px_-24px_rgba(20,20,20,0.35)]">
          {status === "sent" ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12" role="status">
              <span className="w-14 h-14 rounded-full bg-whatsapp text-white flex items-center justify-center mb-5 shadow-[0_6px_20px_-8px_rgba(31,122,77,0.7)]">
                <Check size={26} />
              </span>
              <p className="font-serif text-3xl mb-2">{t.sentTitle}</p>
              <p className="text-muted-foreground mb-8">{t.sentText}</p>
              <button type="button" onClick={() => setStatus("idle")} className={`${BUTTON_LIGHT} cursor-pointer`}>
                {t.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <p className="font-serif text-2xl">{t.formTitle}</p>
              <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cf-name" className="block text-sm mb-1.5">{t.name}</label>
                  <input id="cf-name" name="name" required autoComplete="name" className={FIELD} placeholder={t.namePh} />
                </div>
                <div>
                  <label htmlFor="cf-email" className="block text-sm mb-1.5">{t.email}</label>
                  <input id="cf-email" name="email" type="email" required autoComplete="email" className={FIELD} placeholder={t.emailPh} />
                </div>
              </div>
              <div>
                <label htmlFor="cf-phone" className="block text-sm mb-1.5">
                  {t.phone} <span className="text-muted-foreground">{t.optional}</span>
                </label>
                <input id="cf-phone" name="phone" type="tel" autoComplete="tel" className={FIELD} placeholder={t.phonePh} />
              </div>
              <fieldset>
                <legend className="block text-sm mb-2">{t.topic}</legend>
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
                <label htmlFor="cf-message" className="block text-sm mb-1.5">{t.message}</label>
                <textarea
                  id="cf-message"
                  name="message"
                  required
                  rows={4}
                  className={`${FIELD} resize-none`}
                  placeholder={t.messagePh}
                />
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <button type="submit" disabled={status === "sending"} className={`${BUTTON_DARK} cursor-pointer disabled:opacity-60 disabled:hover:translate-y-0`}>
                  {status === "sending" ? t.sending : t.send}
                </button>
                {status === "error" && (
                  <p className="text-sm text-[#9b2c2c]" role="alert">
                    {t.error}
                  </p>
                )}
                {status === "whatsapp" && (
                  <p className="text-sm text-muted-foreground" role="status">
                    {t.openedWhatsapp}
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
