import type React from "react";
import RootHtml from "@/components/root-html";
import { rootMetadata } from "@/lib/site-metadata";
import "../globals.css";

export const metadata = rootMetadata("en");
export { viewport } from "@/lib/site-metadata";

export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <RootHtml locale="en">{children}</RootHtml>;
}
