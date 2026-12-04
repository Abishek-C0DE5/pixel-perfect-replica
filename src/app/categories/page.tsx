import type { Metadata } from "next";
import { CategoriesView } from "@/components/dovan/categories-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Categories",
  "Browse all fresh grocery and everyday essential categories on Dovan.",
);

export default function CategoriesPage() {
  return <CategoriesView />;
}
