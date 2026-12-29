import BlogIndexPage from "@/views/blog-index-page";
import { blogIndexMetadata } from "@/lib/blog-metadata";

export const revalidate = 300;
export const metadata = blogIndexMetadata();

export default function Page() {
  return <BlogIndexPage />;
}
