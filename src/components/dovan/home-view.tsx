"use client";

import Link from "next/link";
import { useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Leaf,
  Fish,
  Coffee,
  Cookie,
  SprayCan,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroCarousel } from "@/components/dovan/hero-carousel";
import { ProductGrid, SectionHeading, shopHref } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categories } from "@/lib/dovan/catalog";
import { productImages } from "@/components/dovan/images";

export function HomeView() {
  const { products, heroSlides } = useDemo();
  const categoryTrackRef = useRef<HTMLDivElement>(null);
  const icons = [Leaf, Leaf, Fish, Leaf, Leaf, Coffee, Cookie, SprayCan];
  const pictures = ["broccoli", "eggs", null, "bread", "orange", null, null, null];
  const publishedSlides = heroSlides.filter((s) => s.status === "Published");
  const activeSlides = publishedSlides.length > 0 ? publishedSlides : heroSlides.slice(0, 1);

  const scrollCategories = (direction: -1 | 1) => {
    const el = categoryTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 360, behavior: "smooth" });
  };

  return (
    <main className="container-dovan">
      <HeroCarousel slides={activeSlides} />

      <section className="category-section">
        <div className="flex items-center justify-between gap-4 mb-5">
          <SectionHeading title="Shop by category" className="!mb-0" />
          <div className="flex items-center gap-1.5 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              aria-label="Scroll categories left"
              onClick={() => scrollCategories(-1)}
            >
              <ChevronLeft size={15} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="h-8 w-8 rounded-full"
              aria-label="Scroll categories right"
              onClick={() => scrollCategories(1)}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
        <div ref={categoryTrackRef} className="categories-grid categories-scroll">
          {categories.map((cat, i) => {
            const Icon = icons[i] ?? Leaf;
            const pic = pictures[i];
            return (
              <Link className="category-tile" key={cat} href={shopHref({ category: cat })}>
                <div className="category-image">
                  {pic ? (
                    <img src={productImages[pic]} alt="" loading="lazy" width={90} height={90} />
                  ) : (
                    <Icon />
                  )}
                </div>
                {cat}
              </Link>
            );
          })}
        </div>
      </section>

      <section className="product-section">
        <SectionHeading
          title="Today’s choices"
          subtitle="Fresh favorites, handpicked for your everyday."
        />
        <ProductGrid products={products.slice(0, 6)} />
      </section>

      <section className="product-section">
        <SectionHeading
          title="Special deals"
          subtitle="A little more goodness. A little less to spend."
          search={{ deals: true }}
        />
        <ProductGrid
          products={[...products]
            .sort((a, b) => b.original - b.price - (a.original - a.price))
            .slice(0, 6)}
        />
      </section>

      <section className="product-section">
        <SectionHeading
          title="Popular with our community"
          subtitle="The fresh finds everyone is coming back for."
        />
        <ProductGrid products={[...products].sort((a, b) => b.reviews - a.reviews).slice(0, 6)} />
      </section>

      <section className="product-section">
        <SectionHeading
          title="Just arrived"
          subtitle="Discover something fresh for your next basket."
          search={{ sort: "new" }}
        />
        <ProductGrid products={[...products].reverse().slice(0, 6)} />
      </section>

      <section className="product-section">
        <SectionHeading
          title="Picked for you"
          subtitle="A few everyday favorites we think you’ll love."
        />
        <ProductGrid products={products.slice(2, 8)} />
      </section>
    </main>
  );
}
