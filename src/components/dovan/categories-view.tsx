"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { productImages } from "@/components/dovan/images";
import { shopHref } from "@/components/dovan/shared";
import { categories } from "@/lib/dovan/catalog";
import { useDemo } from "@/lib/dovan/store";

const categoryPictures: Record<string, string> = {
  "Fruits & Vegetables": "broccoli",
  "Dairy & Eggs": "eggs",
  "Meat & Seafood": "tomato",
  Bakery: "bread",
  "Pantry Essentials": "orange",
  Beverages: "beverages",
  "Snacks & Sweets": "strawberry",
  Household: "avocado",
};

const categoryBg: string[] = ["bg-secondary", "bg-sky", "bg-peach", "bg-lilac"];

export function CategoriesView() {
  const { products } = useDemo();

  return (
    <main className="container-dovan py-6 pb-24 md:pb-12">
      <div className="mb-6">
        <h1 className="page-title">Categories</h1>
        <p className="page-subtitle">
          Browse all {categories.length} fresh grocery and everyday essential categories.
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {categories.map((cat, idx) => {
          const pic = categoryPictures[cat] ?? "broccoli";
          const count = products.filter(
            (p) => p.status === "Approved" && p.category === cat,
          ).length;
          const tint = categoryBg[idx % categoryBg.length] ?? "bg-secondary";

          return (
            <Link
              key={cat}
              href={shopHref({ category: cat })}
              className="group rounded-xl border border-border bg-card p-4 sm:p-5 flex flex-col items-center text-center hover:border-primary transition-colors"
            >
              <span
                className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full ${tint} grid place-items-center mb-3.5`}
              >
                <img
                  src={productImages[pic]}
                  alt={cat}
                  width={68}
                  height={68}
                  className="w-14 h-14 sm:w-16 sm:h-16 object-contain mix-blend-multiply"
                />
              </span>
              <strong className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                {cat}
              </strong>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground mt-1.5">
                {count} {count === 1 ? "item" : "items"}
                <ArrowRight size={12} className="text-primary opacity-75 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
