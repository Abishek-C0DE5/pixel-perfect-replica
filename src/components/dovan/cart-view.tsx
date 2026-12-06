"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Trash2, ShieldCheck, ShoppingBag, Tag, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Quantity, Empty } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo, calculatePromoDiscount } from "@/lib/dovan/store";
import { money, cartTotal } from "@/lib/dovan/catalog";

export function OrderSummary({ checkout = false }: { checkout?: boolean }) {
  const { cart, products, appliedPromo, setAppliedPromo, applyPromo } = useDemo();
  const [codeInput, setCodeInput] = useState("");
  const subtotal = cartTotal(cart, products);
  const baseDelivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;
  const { discount, delivery, offer } = calculatePromoDiscount(
    appliedPromo,
    subtotal,
    baseDelivery,
  );
  const total = Math.max(0, subtotal - discount + delivery);

  return (
    <aside className="summary">
      <h3>Order summary</h3>
      {checkout &&
        products
          .filter((p) => cart[p.id])
          .map((p) => (
            <div key={p.id} className="flex gap-3 items-center mb-4">
              <img
                src={productImages[p.image]}
                alt={p.name}
                className="w-11 h-11 object-contain"
                width={44}
                height={44}
              />
              <div className="flex-1">
                <p className="text-xs font-medium">{p.name}</p>
                <p className="text-[10px] text-muted-foreground mt-1">
                  {p.unit} × {cart[p.id]}
                </p>
              </div>
              <span className="text-xs">{money(p.price * (cart[p.id] ?? 0))}</span>
            </div>
          ))}
      <div className="my-4 pt-3 border-t border-border">
        {appliedPromo ? (
          <div className="flex items-center justify-between gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Tag size={13} />
              {appliedPromo}
              {offer?.minSubtotal && subtotal < offer.minSubtotal && (
                <span className="font-normal text-primary-foreground/80">
                  (min. {money(offer.minSubtotal)})
                </span>
              )}
            </span>
            <button
              type="button"
              aria-label="Remove promo code"
              className="text-primary-foreground/80 hover:text-primary-foreground cursor-pointer"
              onClick={() => {
                setAppliedPromo(null);
                toast.info("Offer code removed.");
              }}
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              const res = applyPromo(codeInput);
              if (res.ok) {
                toast.success(res.message);
                setCodeInput("");
              } else {
                toast.error(res.message);
              }
            }}
          >
            <input
              aria-label="Offer code"
              placeholder="Offer code"
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
              className="flex-1 !py-2 text-xs uppercase tracking-wider"
            />
            <Button type="submit" variant="outline" size="sm" className="shrink-0">
              Apply
            </Button>
          </form>
        )}
      </div>
      <div className="summary-row">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      {discount > 0 && (
        <div className="summary-row text-primary">
          <span>Discount ({appliedPromo})</span>
          <span>-{money(discount)}</span>
        </div>
      )}
      <div className="summary-row">
        <span className="text-muted-foreground">Delivery</span>
        <span className={delivery === 0 ? "text-primary" : ""}>
          {delivery === 0 ? "Free" : money(delivery)}
        </span>
      </div>
      <div className="summary-row border-t border-border pt-5 font-bold text-base">
        <span>Total</span>
        <span>{money(total)}</span>
      </div>
      {!checkout && (
        <Button asChild className="w-full h-11 mt-3">
          <Link href="/checkout">
            Proceed to checkout
            <ArrowRight />
          </Link>
        </Button>
      )}
      <div className="flex items-center justify-center gap-2 text-[10px] text-muted-foreground mt-5">
        <ShieldCheck size={13} />
        Freshness and quality, guaranteed.
      </div>
      {subtotal < 2000 && subtotal > 0 && (
        <p className="text-xs text-primary bg-secondary p-3 rounded-md mt-5 leading-5">
          Add {money(2000 - subtotal)} more for free delivery.
        </p>
      )}
    </aside>
  );
}

export function CartView() {
  const { cart, products, add } = useDemo();
  const items = products.filter((p) => (cart[p.id] ?? 0) > 0);

  return (
    <main className="container-dovan pt-6">
      <h1 className="page-title">Your fresh little basket</h1>
      <p className="page-subtitle">
        {items.length} {items.length === 1 ? "item" : "items"} selected, with a little goodness in
        every one.
      </p>
      {!items.length ? (
        <Empty
          title="Your basket is waiting"
          text="Fill it with fresh favorites and everyday goodness."
          icon={ShoppingBag}
        />
      ) : (
        <div className="order-layout">
          <section>
            {items.map((p) => (
              <div className="cart-item" key={p.id}>
                <Link href={`/product/${p.id}`}>
                  <img src={productImages[p.image]} alt={p.name} width={90} height={90} />
                </Link>
                <div>
                  <Link href={`/product/${p.id}`} className="font-semibold text-sm">
                    {p.name}
                  </Link>
                  <p className="text-muted-foreground text-xs mt-2">
                    {p.unit} · {money(p.price)}
                  </p>
                  <div className="mt-3">
                    <Quantity value={cart[p.id] ?? 0} onChange={(n) => add(p.id, n)} />
                  </div>
                </div>
                <strong className="text-sm cart-price">{money(p.price * (cart[p.id] ?? 0))}</strong>
                <Button
                  variant="ghost"
                  size="icon"
                  className="remove-item text-muted-foreground"
                  aria-label={`Remove ${p.name}`}
                  onClick={() => add(p.id, -(cart[p.id] ?? 0))}
                >
                  <Trash2 size={15} />
                </Button>
              </div>
            ))}
            <Button variant="link" asChild className="px-0 mt-5">
              <Link href="/shop">
                Continue shopping
                <ArrowRight />
              </Link>
            </Button>
          </section>
          <OrderSummary />
        </div>
      )}
    </main>
  );
}
