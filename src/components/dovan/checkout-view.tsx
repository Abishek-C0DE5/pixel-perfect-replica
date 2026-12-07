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
  MapPin,
  Pencil,
  Plus,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/dovan/shared";
import { AddressForm } from "@/components/dovan/address-modal";
import { OrderSummary } from "./cart-view";
import { useDemo, type SavedAddress } from "@/lib/dovan/store";
import { cartTotal, money } from "@/lib/dovan/catalog";

function toCheckoutAddress(saved: SavedAddress, note = "") {
  const streetLine =
    [saved.street, saved.tole].filter(Boolean).join(", ") || saved.address;
  const cityLine = saved.municipality ?? saved.district ?? "Kathmandu";
  return {
    name: saved.name,
    phone: saved.phone,
    street: streetLine,
    city: cityLine,
    note,
  };
}

export function CheckoutView() {
  const { cart, products, clearCart, setOrders, addresses, setAddresses, profile } =
    useDemo();
  const [step, setStep] = useState(0);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(
    () => addresses[0]?.id ?? null,
  );
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [address, setAddress] = useState(() =>
    addresses[0]
      ? toCheckoutAddress(addresses[0])
      : {
          name: profile.name,
          phone: profile.phone,
          street: "",
          city: "Kathmandu",
          note: "",
        },
  );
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
    <main className="container-dovan pt-6">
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
              if (step === 0) {
                if (addresses.length === 0 || !address.street || !address.city) {
                  toast.error("Please add or select a delivery address.");
                  setAddressModalOpen(true);
                  return;
                }
                if (!/^\d{10}$/.test(address.phone)) {
                  toast.error("Selected address needs a valid 10-digit phone number.");
                  return;
                }
              }
              if (step < 2) setStep(step + 1);
              else place();
            }}
          >
            {step === 0 ? (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                  <div>
                    <h2 className="text-lg">Where shall we deliver?</h2>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Choose a saved address from your profile or add a new one.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressModalOpen(true);
                    }}
                  >
                    <Plus size={14} />
                    Add new address
                  </Button>
                </div>

                {addressModalOpen ? (
                  <div className="rounded-xl border border-border bg-white p-5 mb-6">
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-border">
                      <h3 className="text-sm font-bold text-foreground">
                        {editingAddress ? "Edit delivery address" : "Add a delivery address"}
                      </h3>
                    </div>
                    <AddressForm
                      inline
                      key={editingAddress?.id ?? "new"}
                      initialAddress={editingAddress}
                      defaultName={profile.name}
                      defaultPhone={profile.phone}
                      onCancel={() => {
                        setAddressModalOpen(false);
                        setEditingAddress(null);
                      }}
                      onSave={(payload, existingId) => {
                        if (existingId !== undefined) {
                          const updated: SavedAddress = { ...payload, id: existingId };
                          setAddresses((prev) =>
                            prev.map((item) => (item.id === existingId ? updated : item)),
                          );
                          setSelectedAddressId(existingId);
                          setAddress((prev) => toCheckoutAddress(updated, prev.note));
                          toast.success("Delivery address updated.");
                        } else {
                          const newSaved: SavedAddress = { ...payload, id: Date.now() };
                          setAddresses((prev) => [...prev, newSaved]);
                          setSelectedAddressId(newSaved.id);
                          setAddress((prev) => toCheckoutAddress(newSaved, prev.note));
                          toast.success("Delivery address saved to your profile.");
                        }
                        setAddressModalOpen(false);
                        setEditingAddress(null);
                      }}
                    />
                  </div>
                ) : addresses.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-white p-6 text-center mb-6">
                    <MapPin size={24} className="mx-auto text-primary mb-2" />
                    <p className="text-sm font-semibold text-foreground">No saved addresses yet</p>
                    <p className="text-xs text-muted-foreground mt-1 mb-4">
                      Add a delivery address using Province, District, Municipality, or GPS.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setEditingAddress(null);
                        setAddressModalOpen(true);
                      }}
                    >
                      <Plus size={14} />
                      Add delivery address
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
                    {addresses.map((saved, idx) => {
                      const isSelected = selectedAddressId === saved.id;
                      return (
                        <div
                          key={saved.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => {
                            setSelectedAddressId(saved.id);
                            setAddress((prev) => toCheckoutAddress(saved, prev.note));
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setSelectedAddressId(saved.id);
                              setAddress((prev) => toCheckoutAddress(saved, prev.note));
                            }
                          }}
                          className={`text-left rounded-xl border p-4 transition-all cursor-pointer ${
                            isSelected
                              ? "border-primary bg-white ring-1 ring-primary/25"
                              : "border-border bg-white hover:border-foreground/25"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <MapPin size={15} className="text-primary shrink-0" />
                              <span className="text-sm font-bold text-foreground truncate">
                                {saved.label}
                              </span>
                              {idx === 0 && (
                                <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[10px] font-semibold">
                                  Default
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                aria-label={`Edit ${saved.label}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingAddress(saved);
                                  setAddressModalOpen(true);
                                }}
                                className="h-6 w-6 rounded-full grid place-items-center text-muted-foreground hover:text-foreground hover:bg-muted"
                              >
                                <Pencil size={12} />
                              </button>
                              <span
                                className={`h-4 w-4 rounded-full border grid place-items-center ${
                                  isSelected
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "border-border bg-white"
                                }`}
                              >
                                {isSelected && <Check size={10} />}
                              </span>
                            </div>
                          </div>
                          <p className="text-xs font-medium text-foreground mt-2">
                            {saved.name} · {saved.phone}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {saved.address}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <label className="form-field">
                  Delivery instructions (optional)
                  <textarea
                    value={address.note}
                    onChange={(e) => setAddress({ ...address, note: e.target.value })}
                    placeholder="A landmark or anything we should know"
                    rows={3}
                  />
                </label>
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
                  Demo selection only | no payment will be processed.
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
                            : "Demo payment method | no details needed"}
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
