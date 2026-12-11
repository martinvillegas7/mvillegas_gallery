"use client";

import type React from "react";

import { useState } from "react";
import { Instagram, Mail } from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  instagramProfileUrl,
  type ExtraSocial,
} from "@/lib/site-content-types";

type ContactProps = {
  email?: string;
  instagram?: string;
  extraSocials?: ExtraSocial[];
};

const Contact = ({
  email = DEFAULT_SITE_CONTENT.contact.email,
  instagram = DEFAULT_SITE_CONTENT.contact.instagram,
  extraSocials = [],
}: ContactProps) => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Sin servidor de correo: abre el correo del visitante con el mensaje listo.
    const subject = `Contacto desde la web - ${formData.name || formData.email}`;
    const body = `${formData.message}\n\n${formData.name}\n${formData.email}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
    setFormData({ name: "", email: "", message: "" });
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <section
      id="contact"
      className="w-full min-h-[calc(100dvh-8rem)] py-20 md:py-32 px-4 sm:px-6 lg:px-14"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20">
          <div>
            <h2 className="font-serif font-normal text-5xl md:text-[64px] leading-none mb-6">
              Agenda o cotiza
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed mb-8">
              Retratos, eventos, mascotas, viajes o copias impresas de mis
              fotos. Escríbeme por correo o por Instagram y te respondo.
            </p>
            <div className="space-y-4">
              <a
                href={`mailto:${email}`}
                className="flex items-center gap-3 font-serif text-lg md:text-xl hover:opacity-70 transition-opacity"
              >
                <Mail size={20} /> {email}
              </a>
              <a
                href={instagramProfileUrl(instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 font-serif text-lg md:text-xl hover:opacity-70 transition-opacity"
              >
                <Instagram size={20} /> @{instagram.replace(/^@/, "")}
              </a>
            </div>
            {extraSocials.length > 0 ? (
              <div className="mt-6 space-y-2">
                {extraSocials.map((social) => (
                  <a
                    key={`${social.name}-${social.url}`}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {social.name}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm mb-2"
                >
                  Tu nombre completo
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-white border border-border rounded-[12px] text-foreground placeholder-muted-foreground focus:outline-none focus:border-foreground transition-colors duration-300"
                  placeholder="Escribe tu nombre aquí"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm mb-2"
                >
                  Tu correo electrónico*
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-white border border-border rounded-[12px] text-foreground placeholder-muted-foreground focus:outline-none focus:border-foreground transition-colors duration-300"
                  placeholder="tu@email.com"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm mb-2"
                >
                  Tu mensaje*
                </label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 bg-white border border-border rounded-[12px] text-foreground placeholder-muted-foreground focus:outline-none focus:border-foreground transition-colors duration-300 resize-none"
                  placeholder="Cuéntame sobre tu proyecto..."
                />
              </div>

              <button
                type="submit"
                className="px-8 py-3.5 rounded-full shadow-[0_6px_20px_-8px_rgba(20,20,20,0.55)] bg-foreground text-background text-sm hover:opacity-85 transition-opacity duration-300 cursor-pointer"
              >
                Enviar mensaje
              </button>

              {submitted && (
                <div className="p-4 border border-border rounded-[12px] text-muted-foreground text-center text-sm">
                  Se abrió tu correo con el mensaje listo. Solo dale enviar.
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
