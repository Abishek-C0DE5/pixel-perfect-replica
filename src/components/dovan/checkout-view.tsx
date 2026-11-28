"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Truck,
  CreditCard,
  Banknote,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Breadcrumb, Empty } from "@/components/dovan/shared";
import { OrderSummary } from "./cart-view";
import { useDemo } from "@/lib/dovan/store";
import { cartTotal, money } from "@/lib/dovan/catalog";

export function CheckoutView() {
  const { cart, products, clearCart, setOrders } = useDemo();
  const [step, setStep] = useState(0);
  const [address, setAddress] = useState({
    name: "Abishek Stha",
    phone: "9841234567",
    street: "House 24, Lazimpat Road",
    city: "Kathmandu",
    note: "",
  });
  const [slot, setSlot] = useState("Today · 4:00 PM – 6:00 PM");
  const [payment, setPayment] = useState("Cash on delivery");
  const [confirmed, setConfirmed] = useState("");
  const [total, setTotal] = useState(0);

  const place = () => {
    const subtotal = cartTotal(cart, products);
    const amount = subtotal + (subtotal >= 2000 ? 0 : 100);
    const id = `DV-${10500 + Math.floor(Math.random() * 9000)}`;
    setOrders((old) => [
      {
        id,
        date: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        total: amount,
        status: "Preparing",
        items: Object.entries(cart).map(([itemId, quantity]) => ({ id: itemId, quantity })),
        address: `${address.street}, ${address.city}`,
        payment,
      },
      ...old,
    ]);
    setTotal(amount);
    setConfirmed(id);
    clearCart();
    toast.success("Your demo order is confirmed!");
  };

  if (confirmed) {
    return (
      <main className="container-dovan">
        <div className="empty-state max-w-xl mx-auto">
          <CheckCircle2 size={60} />
          <span className="text-primary text-xs font-semibold">
            A LITTLE GOODNESS IS ON ITS WAY
          </span>
          <h1 className="page-title mt-4">Thank you, {address.name.split(" ")[0]}!</h1>
          <p>
            Your demo order <strong>{confirmed}</strong> is confirmed.
          </p>
          <div className="record-card text-left my-7">
            <div className="summary-row">
              <span>Delivery to</span>
              <strong>{address.city}</strong>
            </div>
            <div className="summary-row">
              <span>Delivery slot</span>
              <strong className="text-xs">{slot}</strong>
            </div>
            <div className="summary-row">
              <span>Payment</span>
              <strong>{payment}</strong>
            </div>
            <div className="summary-row border-t border-border pt-4">
              <span>Total</span>
              <strong>{money(total)}</strong>
            </div>
          </div>
          <div className="flex gap-3 justify-center">
            <Button asChild>
              <Link href="/account/orders">
                View my orders
                <ArrowRight />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/shop">Keep exploring</Link>
            </Button>
          </div>
          <p className="text-xs mt-7">This is a demonstration. No payment has been collected.</p>
        </div>
      </main>
    );
  }

  if (!Object.keys(cart).length) {
    return (
      <main className="container-dovan">
        <Empty
          title="Let’s start with a fresh basket"
          text="Add your favorite products before checking out."
        />
      </main>
    );
  }

  return (
    <main className="container-dovan">
      <Breadcrumb items={["Shopping cart", "Checkout"]} />
      <h1 className="page-title">A fresh delivery, on your terms.</h1>
      <p className="page-subtitle">Just a few details, and we’ll take care of the rest.</p>
      <div className="step-line">
        {["Delivery address", "Delivery slot", "Payment"].map((s, i) => (
          <span key={s} className={i <= step ? "current" : ""}>
            <b className="step-number">{i < step ? <Check size={13} /> : i + 1}</b>
            {s}
          </span>
        ))}
      </div>
      <div className="order-layout">
        <section>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (step === 0 && !/^\d{10}$/.test(address.phone)) {
                toast.error("Enter a valid 10-digit phone number.");
                return;
              }
              if (step < 2) setStep(step + 1);
              else place();
            }}
          >
            {step === 0 ? (
              <>
                <h2 className="text-lg mb-6">Where shall we deliver?</h2>
                <div className="form-grid">
                  {[
                    ["name", "Full name"],
                    ["phone", "Phone number"],
                    ["street", "Street address"],
                    ["city", "City"],
                  ].map(([key, label]) => {
                    const k = key as keyof typeof address;
                    return (
                      <label className="form-field" key={key}>
                        {label}
                        <input
                          required
                          value={address[k]}
                          onChange={(e) => setAddress({ ...address, [k]: e.target.value })}
                          {...(key === "phone"
                            ? { inputMode: "tel" as const, pattern: "[0-9]{10}" }
                            : { minLength: 2 })}
                        />
                      </label>
                    );
                  })}
                  <label className="form-field md:col-span-2">
                    Delivery instructions (optional)
                    <textarea
                      value={address.note}
                      onChange={(e) => setAddress({ ...address, note: e.target.value })}
                      placeholder="A landmark or anything we should know"
                      rows={3}
                    />
                  </label>
                </div>
              </>
            ) : step === 1 ? (
              <>
                <h2 className="text-lg mb-2">Choose a little time for freshness.</h2>
                <p className="text-xs text-muted-foreground mb-6">
                  Available delivery windows for {address.city}.
                </p>
                {[
                  "Today · 4:00 PM – 6:00 PM",
                  "Today · 6:00 PM – 8:00 PM",
                  "Tomorrow · 8:00 AM – 10:00 AM",
                  "Tomorrow · 10:00 AM – 12:00 PM",
                ].map((x) => (
                  <label key={x} className="choice">
                    <input
                      type="radio"
                      name="slot"
                      checked={slot === x}
                      onChange={() => setSlot(x)}
                    />
                    <Truck size={20} className="text-primary" />
                    {x}
                  </label>
                ))}
              </>
            ) : (
              <>
                <h2 className="text-lg mb-2">How would you like to pay?</h2>
                <p className="text-xs text-muted-foreground mb-6">
                  Demo selection only — no payment will be processed.
                </p>
                {[
                  [Banknote, "Cash on delivery"],
                  [Smartphone, "Digital wallet"],
                  [CreditCard, "Credit / debit card"],
                ].map(([Icon, label]) => {
                  const I = Icon as typeof Banknote;
                  return (
                    <label key={String(label)} className="choice">
                      <input
                        type="radio"
                        name="payment"
                        checked={payment === label}
                        onChange={() => setPayment(String(label))}
                      />
                      <I size={20} className="text-primary" />
                      <div>
                        <strong className="block text-sm">{String(label)}</strong>
                        <span className="text-[10px] text-muted-foreground">
                          {label === "Cash on delivery"
                            ? "Pay when your fresh finds arrive"
                            : "Demo payment method — no details needed"}
                        </span>
                      </div>
                    </label>
                  );
                })}
                <div className="bg-muted p-4 rounded-md mt-6 text-xs leading-6">
                  <strong>Delivering to {address.name}</strong>
                  <p>
                    {address.street}, {address.city}
                  </p>
                  <p>
                    {address.phone} · {slot}
                  </p>
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="px-0"
                    onClick={() => setStep(0)}
                  >
                    Edit delivery details
                  </Button>
                </div>
              </>
            )}
            <div className="flex justify-between mt-8">
              {step > 0 ? (
                <Button type="button" variant="outline" onClick={() => setStep(step - 1)}>
                  <ArrowLeft />
                  Back
                </Button>
              ) : (
                <Button variant="ghost" asChild>
                  <Link href="/cart">
                    <ArrowLeft />
                    Back to cart
                  </Link>
                </Button>
              )}
              <Button type="submit" className="h-11">
                {step === 2 ? "Place demo order" : "Continue"}
                <ArrowRight />
              </Button>
            </div>
          </form>
        </section>
        <OrderSummary checkout />
      </div>
    </main>
  );
}
