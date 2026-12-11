"use client";

import ScrollReveal from "@/components/scroll-reveal";
import { useLocale } from "@/components/use-locale";
import { getDictionary } from "@/lib/i18n";
import { BUTTON_LIGHT } from "@/components/whatsapp-button";
import { instagramProfileUrl, type TextProps } from "@/lib/site-content-types";
import { EditableParagraphs, EditableText } from "@/components/admin/edit-mode";
import { Instagram } from "lucide-react";

type AboutProps = {
  title: TextProps;
  text: TextProps;
  instagram: string;
};

const About = ({ title, text, instagram }: AboutProps) => {
  const t = getDictionary(useLocale()).about;

  return (
    <section
      id="about"
      className="w-full pt-24 md:pt-32 px-4 sm:px-6 lg:px-14 scroll-mt-24"
    >
      <div className="max-w-[1440px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-20 items-center">
          <ScrollReveal>
            <div>
              <EditableText {...title} as="h2" className="font-serif font-normal text-4xl md:text-5xl mb-8" />
              <EditableParagraphs
                {...text}
                className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6"
                lastClassName="!mb-0"
              />
            </div>
          </ScrollReveal>

          <ScrollReveal delay={120} direction="right">
            <div>
              <div className="relative overflow-hidden rounded-2xl aspect-[4/5] max-w-md mx-auto md:max-w-none">
                <img
                  src="/autoretrato.jpg"
                  alt={t.photoAlt}
                  width={1200}
                  height={1800}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </ScrollReveal>
        </div>

        <ScrollReveal delay={80}>
          <div className="flex justify-center mt-12 md:mt-14">
            <a
              href={instagramProfileUrl(instagram)}
              target="_blank"
              rel="noopener noreferrer"
              className={BUTTON_LIGHT}
            >
              <Instagram size={18} strokeWidth={1.7} aria-hidden="true" />
              {t.instagram}
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default About;
