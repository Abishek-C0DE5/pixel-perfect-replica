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
          <div className="flex items-center justify-between gap-2 rounded-lg bg-secondary text-primary px-3 py-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Tag size={13} />
              {appliedPromo}
              {offer?.minSubtotal && subtotal < offer.minSubtotal && (
                <span className="font-normal text-primary/80">
                  (min. {money(offer.minSubtotal)})
                </span>
              )}
            </span>
            <button
              type="button"
              aria-label="Remove promo code"
              className="text-primary/80 hover:text-primary cursor-pointer"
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
  const { cart, products, add, appliedPromo } = useDemo();
  const items = products.filter((p) => (cart[p.id] ?? 0) > 0);
  const subtotal = cartTotal(cart, products);
  const baseDelivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;
  const { discount, delivery } = calculatePromoDiscount(
    appliedPromo,
    subtotal,
    baseDelivery,
  );
  const total = Math.max(0, subtotal - discount + delivery);
  const totalQty = items.reduce((sum, p) => sum + (cart[p.id] ?? 0), 0);

  return (
    <main className="container-dovan pt-4 pb-36 md:pt-6 md:pb-12">
      <h1 className="page-title !text-xl md:!text-[32px]">Your fresh little basket</h1>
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
        <>
          {/* Mobile Free Delivery Progress */}
          <div className="md:hidden mt-4 rounded-2xl border border-border bg-white p-3.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground">
                {subtotal >= 2000
                  ? "Free doorstep delivery unlocked!"
                  : `Add ${money(2000 - subtotal)} more for free delivery`}
              </span>
              <span className="text-[11px] font-bold text-primary">
                {Math.min(100, Math.round((subtotal / 2000) * 100))}%
              </span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all duration-300"
                style={{ width: `${Math.min(100, Math.round((subtotal / 2000) * 100))}%` }}
              />
            </div>
          </div>

          <div className="order-layout !mt-4 md:!mt-[30px]">
            <section>
              {/* Mobile Cart Cards */}
              <div className="md:hidden space-y-3">
                {items.map((p) => {
                  const qty = cart[p.id] ?? 0;
                  return (
                    <div
                      className="rounded-2xl border border-border bg-white p-3.5 flex gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.03)]"
                      key={p.id}
                    >
                      <Link
                        href={`/product/${p.id}`}
                        className="w-[74px] h-[74px] rounded-xl bg-white border border-border/60 p-1.5 flex items-center justify-center shrink-0"
                      >
                        <img
                          src={productImages[p.image]}
                          alt={p.name}
                          width={64}
                          height={64}
                          className="w-full h-full object-contain"
                        />
                      </Link>
                      <div className="min-w-0 flex-1 flex flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <Link
                              href={`/product/${p.id}`}
                              className="font-bold text-[13.5px] text-foreground leading-snug line-clamp-2 block"
                            >
                              {p.name}
                            </Link>
                            <p className="text-muted-foreground text-[11.5px] mt-0.5">
                              {p.unit} · {money(p.price)}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="w-7 h-7 rounded-full grid place-items-center text-muted-foreground hover:text-destructive shrink-0 -mt-0.5 -mr-1"
                            aria-label={`Remove ${p.name}`}
                            onClick={() => add(p.id, -qty)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="flex items-center justify-between gap-2 mt-2.5">
                          <Quantity value={qty} onChange={(n) => add(p.id, n)} />
                          <strong className="text-[14px] font-bold text-foreground">
                            {money(p.price * qty)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop Cart Rows */}
              <div className="hidden md:block">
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
                    <strong className="text-sm cart-price">
                      {money(p.price * (cart[p.id] ?? 0))}
                    </strong>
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
              </div>

              <Button variant="link" asChild className="px-0 mt-4 md:mt-5">
                <Link href="/shop">
                  Continue shopping
                  <ArrowRight />
                </Link>
              </Button>
            </section>
            <OrderSummary />
          </div>

          {/* Sticky Mobile Checkout Bar */}
          <div className="fixed bottom-[58px] left-0 right-0 z-30 md:hidden bg-white/95 backdrop-blur-sm border-t border-border px-4 py-3 flex items-center justify-between gap-3 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
            <div className="min-w-0">
              <span className="block text-[11px] text-muted-foreground">
                Total ({totalQty} {totalQty === 1 ? "item" : "items"})
              </span>
              <strong className="text-base font-bold text-foreground">{money(total)}</strong>
            </div>
            <Button asChild size="sm" className="h-10 px-5 rounded-xl shrink-0">
              <Link href="/checkout">
                Checkout
                <ArrowRight size={15} />
              </Link>
            </Button>
          </div>
        </>
      )}
    </main>
  );
}
