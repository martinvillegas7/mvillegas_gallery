"use client";

import { useState } from "react";
import Link from "next/link";
import PhotosTab from "@/components/admin/photos-tab";
import BlogTab from "@/components/admin/blog-tab";
import { logoutAdmin } from "@/components/admin/session";

const TABS = [
  { id: "fotos", label: "Fotos" },
  { id: "blog", label: "Blog" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function AdminDashboard({ initialTab = "fotos" }: { initialTab?: TabId }) {
  const [tab, setTab] = useState<TabId>(initialTab);

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b border-border/60 bg-background/95">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-serif text-2xl">Administración</p>
            <p className="text-sm text-muted-foreground">Fotos, blog y edición de la web</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/" className="rounded-full border border-border px-4 py-2 text-sm hover:border-foreground/40">
              Editar la web
            </Link>
            <button
              type="button"
              onClick={() => void logoutAdmin().then(() => window.location.replace("/admin"))}
              className="rounded-full bg-[#141414] text-white px-4 py-2 text-sm cursor-pointer"
            >
              Cerrar sesión
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-1.5 rounded-full text-sm border cursor-pointer ${
                tab === item.id ? "bg-foreground text-background border-foreground" : "border-border text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        {tab === "fotos" ? <PhotosTab /> : <BlogTab />}
      </div>
    </div>
  );
}
