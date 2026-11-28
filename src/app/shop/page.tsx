import type { Metadata } from "next";
import { Suspense } from "react";
import { ShopView } from "@/components/dovan/shop-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Shop fresh groceries",
  "Browse Dovan’s fresh produce, dairy, bakery, and everyday groceries. Find your favorites with category and price filters.",
);

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <main className="container-dovan py-12 text-xs text-muted-foreground">
          Loading fresh finds...
        </main>
      }
    >
      <ShopView />
    </Suspense>
  );
}
