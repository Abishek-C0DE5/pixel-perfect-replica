"use client";

import Link from "next/link";
import {
  ArrowRight,
  Leaf,
  Truck,
  ShieldCheck,
  Headphones,
  Fish,
  Coffee,
  Cookie,
  SprayCan,
} from "lucide-react";
import { HeroCarousel } from "@/components/dovan/hero-carousel";
import { ProductGrid, SectionHeading, shopHref } from "@/components/dovan/shared";
import { useDemo } from "@/lib/dovan/store";
import { categories } from "@/lib/dovan/catalog";
import { productImages } from "@/components/dovan/images";

export function HomeView() {
  const { products, heroSlides } = useDemo();
  const icons = [Leaf, Leaf, Fish, Leaf, Leaf, Coffee, Cookie, SprayCan];
  const pictures = ["broccoli", "eggs", null, "bread", "orange", null, null, null];
  const publishedSlides = heroSlides.filter((s) => s.status === "Published");
  const activeSlides = publishedSlides.length > 0 ? publishedSlides : heroSlides.slice(0, 1);

  return (
    <main className="container-dovan">
      <HeroCarousel slides={activeSlides} />

      <section className="benefits">
        {[
          [Truck, "Fresh to your doorstep", "Fast, reliable delivery"],
          [Leaf, "Picked for quality", "Freshness in every order"],
          [ShieldCheck, "Shop with confidence", "Safe & secure checkout"],
          [Headphones, "Always here for you", "Friendly customer support"],
        ].map(([Icon, title, sub]) => {
          const I = Icon as typeof Truck;
          return (
            <div className="benefit" key={String(title)}>
              <I />
              <div>
                <strong>{String(title)}</strong>
                <small>{String(sub)}</small>
              </div>
            </div>
          );
        })}
      </section>

      <section className="category-section">
        <SectionHeading title="Shop by category" />
        <div className="categories-grid">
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

      <div className="promo-grid">
        <section className="promo">
          <span className="text-[10px] font-semibold text-primary">FRESH FROM THE FARM</span>
          <h3>
            Good food.
            <br />
            Better beginnings.
          </h3>
          <p>Bring home the best of the harvest.</p>
          <Link
            href={shopHref(categories[0] ? { category: categories[0] } : undefined)}
            className="view-all mt-4"
          >
            Explore fresh produce <ArrowRight size={13} />
          </Link>
          <img
            src={productImages["tomato"]}
            alt="Fresh vine-ripened tomatoes"
            loading="lazy"
            width={230}
            height={230}
          />
        </section>
        <section className="promo">
          <span className="text-[10px] font-semibold text-primary">EVERYDAY ESSENTIALS</span>
          <h3>
            Your mornings,
            <br />
            made a little better.
          </h3>
          <p>Wholesome staples for a fresh start.</p>
          <Link
            href={shopHref(categories[1] ? { category: categories[1] } : undefined)}
            className="view-all mt-4"
          >
            Shop dairy & eggs <ArrowRight size={13} />
          </Link>
          <img
            src={productImages["milk"]}
            alt="Farm-fresh milk"
            loading="lazy"
            width={230}
            height={230}
          />
        </section>
      </div>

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
