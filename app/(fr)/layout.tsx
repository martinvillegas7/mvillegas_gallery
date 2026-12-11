import type React from "react";
import RootHtml from "@/components/root-html";
import { rootMetadata } from "@/lib/site-metadata";
import "../globals.css";

export const metadata = rootMetadata("fr");
export { viewport } from "@/lib/site-metadata";

export default function FrenchLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml locale="fr">{children}</RootHtml>;
}
