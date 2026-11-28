import type { Metadata } from "next";
import { HomeView } from "@/components/dovan/home-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Fresh finds. Everyday goodness.",
  "Shop Dovan for farm-fresh groceries, organic produce, and thoughtfully chosen everyday essentials in Nepal.",
);

export default function HomePage() {
  return <HomeView />;
}
