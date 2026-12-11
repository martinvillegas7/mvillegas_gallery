import HomePage from "@/views/home-page";
import { pageMetadata } from "@/lib/site-metadata";
import { getDictionary } from "@/lib/i18n";

export const revalidate = 300;

export const metadata = pageMetadata("fr", "home", getDictionary("fr").meta.homeTitle, getDictionary("fr").meta.homeDescription);

export default function Page() {
  return <HomePage locale="fr" />;
}
