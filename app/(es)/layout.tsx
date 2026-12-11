import type React from "react";
import RootHtml from "@/components/root-html";
import { rootMetadata } from "@/lib/site-metadata";
import "../globals.css";

export const metadata = rootMetadata("es");
export { viewport } from "@/lib/site-metadata";

export default function SpanishLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml locale="es">{children}</RootHtml>;
}
