"use client";

import Link from "next/link";
import { ArrowRight, Trash2, ShieldCheck, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumb, Quantity, Empty } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money, cartTotal } from "@/lib/dovan/catalog";

export function OrderSummary({ checkout = false }: { checkout?: boolean }) {
  const { cart, products } = useDemo();
  const subtotal = cartTotal(cart, products);
  const delivery = subtotal >= 2000 || subtotal === 0 ? 0 : 100;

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
      <div className="summary-row">
        <span className="text-muted-foreground">Subtotal</span>
        <span>{money(subtotal)}</span>
      </div>
      <div className="summary-row">
        <span className="text-muted-foreground">Delivery</span>
        <span className={delivery === 0 ? "text-primary" : ""}>
          {delivery === 0 ? "Free" : money(delivery)}
        </span>
      </div>
      <div className="summary-row border-t border-border pt-5 font-bold text-base">
        <span>Total</span>
        <span>{money(subtotal + delivery)}</span>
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
    <main className="container-dovan">
      <Breadcrumb items={["Shopping cart"]} />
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
