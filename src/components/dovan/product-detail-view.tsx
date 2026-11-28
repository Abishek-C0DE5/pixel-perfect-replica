"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Heart,
  ShoppingCart,
  Star,
  Truck,
  ShieldCheck,
  Leaf,
  Check,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  Quantity,
  ProductGrid,
  SectionHeading,
  Empty,
} from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";

export function ProductDetailView({ id }: { id: string }) {
  const { products, add, favorites, favorite } = useDemo();
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState("Description");
  const [gallery, setGallery] = useState(0);
  const [review, setReview] = useState(false);

  const p = products.find((item) => item.id === id);
  if (!p) {
    return (
      <main className="container-dovan">
        <Empty title="Product not found" text="Let’s find something else for your basket." />
      </main>
    );
  }

  const liked = favorites.includes(id);

  return (
    <main className="container-dovan">
      <Breadcrumb items={[p.category, p.name]} />
      <div className="detail-layout">
        <div>
          <div className="detail-main-image">
            <img
              src={productImages[p.image]}
              alt={p.name}
              width={500}
              height={500}
              className={gallery === 1 ? "scale-110" : ""}
            />
          </div>
          <div className="flex gap-3 mt-4">
            {[0, 1].map((i) => (
              <Button
                key={i}
                variant="outline"
                className={`h-20 w-20 p-2 ${gallery === i ? "border-primary" : ""}`}
                onClick={() => setGallery(i)}
                aria-label={i ? "View close-up" : "View product"}
              >
                <img src={productImages[p.image]} alt="" width={60} height={60} />
              </Button>
            ))}
          </div>
        </div>
        <div className="detail-copy">
          <span className="status">
            <Leaf size={12} />
            Fresh & thoughtfully selected
          </span>
          <h1>{p.name}</h1>
          <div className="flex gap-2 items-center text-xs">
            <Star size={14} className="text-warning fill-warning" />
            <strong>{p.rating}</strong>
            <span className="text-muted-foreground">({p.reviews} reviews)</span>
            <span className="text-border">|</span>
            <span className="text-primary">{p.stock > 0 ? "In stock" : "Out of stock"}</span>
          </div>
          <div className="flex gap-3 items-center mt-7 mb-3">
            <strong className="text-3xl text-primary">{money(p.price)}</strong>
            <del className="text-muted-foreground text-lg">{money(p.original)}</del>
            <span className="status">Save {Math.round((1 - p.price / p.original) * 100)}%</span>
          </div>
          <p className="text-xs">Price per {p.unit} · Inclusive of all taxes</p>
          <p className="text-sm mt-6 mb-7">{p.description}</p>
          <div className="border-t border-border pt-6">
            <div className="flex items-center gap-4 mb-5">
              <span className="text-xs">Quantity</span>
              <Quantity
                value={quantity}
                onChange={(n) => setQuantity(Math.max(1, Math.min(p.stock, quantity + n)))}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => favorite(id)}
                aria-label="Favorite product"
                className={liked ? "text-destructive" : ""}
              >
                <Heart fill={liked ? "currentColor" : "none"} />
              </Button>
            </div>
            <div className="flex gap-3">
              <Button className="h-11 flex-1" onClick={() => add(id, quantity)} disabled={!p.stock}>
                <ShoppingCart />
                Add to cart
              </Button>
              <Button variant="outline" className="h-11 flex-1" asChild>
                <Link href="/checkout" onClick={() => add(id, quantity)}>
                  Buy now
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
          <div className="mt-6 space-y-3 text-xs text-muted-foreground">
            <div className="flex gap-2 items-center">
              <Truck size={16} className="text-primary" />
              Delivered fresh to your door · Same-day slots available
            </div>
            <div className="flex gap-2 items-center">
              <ShieldCheck size={16} className="text-primary" />
              Quality checked. Carefully packed.
            </div>
            <div className="flex gap-2 items-center">
              <Check size={16} className="text-primary" />
              Free delivery on orders over Rs. 2,000
            </div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {["Description", "Product information", "Reviews"].map((x) => (
          <Button
            key={x}
            variant="ghost"
            className={tab === x ? "active" : ""}
            onClick={() => setTab(x)}
          >
            {x}
            {x === "Reviews" ? ` (${p.reviews})` : ""}
          </Button>
        ))}
      </div>

      {tab === "Description" ? (
        <div className="max-w-3xl text-sm text-muted-foreground leading-7">
          <p>{p.description}</p>
          <p className="mt-3">
            Our promise is simple: great ingredients, reliable quality, and a little more care in
            every delivery. Keep in a cool, dry place and enjoy while fresh.
          </p>
        </div>
      ) : tab === "Product information" ? (
        <div className="max-w-xl space-y-4 text-sm">
          <div className="summary-row">
            <span>Category</span>
            <span>{p.category}</span>
          </div>
          <div className="summary-row">
            <span>Pack size</span>
            <span>{p.unit}</span>
          </div>
          <div className="summary-row">
            <span>Origin</span>
            <span>Selected local & regional farms</span>
          </div>
          <div className="summary-row">
            <span>Storage</span>
            <span>Keep cool and enjoy fresh</span>
          </div>
        </div>
      ) : (
        <div>
          <div className="flex justify-between items-center">
            <h3 className="text-lg">Customer reviews</h3>
            <Button variant="outline" onClick={() => setReview(!review)}>
              Write a review
            </Button>
          </div>
          {review && (
            <form
              className="mt-5 max-w-lg space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                setReview(false);
                toast.success("Thank you! Your demo review has been submitted.");
              }}
            >
              <select aria-label="Review rating">
                <option>5 stars</option>
                <option>4 stars</option>
                <option>3 stars</option>
                <option>2 stars</option>
                <option>1 star</option>
              </select>
              <textarea
                required
                minLength={10}
                placeholder="How was your fresh find?"
                aria-label="Review"
              />
              <Button type="submit">Submit review</Button>
            </form>
          )}
          {[
            ["Sita K.", "Beautifully fresh and carefully packed. Will definitely order again."],
            ["Aarav S.", "Great quality and arrived right on time. A new everyday favorite."],
          ].map(([name, text]) => (
            <div className="py-5 border-b border-border" key={name}>
              <div className="flex items-center gap-3">
                <strong className="text-sm">{name}</strong>
                <span className="text-primary text-[10px]">Verified demo purchase</span>
                <span className="text-warning text-xs">★★★★★</span>
              </div>
              <p className="text-sm text-muted-foreground mt-3">{text}</p>
            </div>
          ))}
        </div>
      )}

      <section className="product-section mt-10">
        <SectionHeading title="You might also love" />
        <ProductGrid products={products.filter((x) => x.id !== id).slice(0, 6)} />
      </section>
    </main>
  );
}
