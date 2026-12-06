"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  MapPin,
  ShoppingBag,
  Heart,
  Bell,
  Gift,
  UsersRound,
  LifeBuoy,
  Settings,
  Plus,
  ArrowLeft,
  ArrowRight,
  Copy,
  Check,
  Download,
  Eye,
  EyeOff,
  Lock,
  MessageCircle,
  Pencil,
  RotateCcw,
  Trash2,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ProductGrid, Empty, Modal, Status } from "@/components/dovan/shared";
import { AddressModal } from "@/components/dovan/address-modal";
import {
  LiveChatContent,
  NewTicketContent,
  RightSupportPanel,
  type ChatAttachment,
  type ChatMessage,
  type TicketDraft,
} from "@/components/dovan/live-chat-drawer";
import { productImages } from "@/components/dovan/images";
import { useDemo, PROMO_OFFERS, type SavedAddress } from "@/lib/dovan/store";
import { money, type DemoOrder } from "@/lib/dovan/catalog";

export const accountPages = [
  ["profile", "My profile", UserRound],
  ["addresses", "Saved addresses", MapPin],
  ["orders", "My orders", ShoppingBag],
  ["favorites", "Favorites", Heart],
  ["notifications", "Notifications", Bell],
  ["rewards", "Promotions & offers", Ticket],
  ["referrals", "Refer a friend", UsersRound],
  ["support", "Help & support", LifeBuoy],
  ["settings", "Settings", Settings],
] as const;

export function AccountView({ section }: { section: string }) {
  const {
    products,
    favorites,
    orders,
    points,
    profile,
    setProfile,
    addresses,
    setAddresses,
    location,
    setLocation,
    add,
    appliedPromo,
    setAppliedPromo,
    claimedBonusCodes,
    applyPromo,
  } = useDemo();
  const [promoInput, setPromoInput] = useState("");
  const [draftProfile, setDraftProfile] = useState(profile);
  const [draftLocation, setDraftLocation] = useState(location);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editingPassword, setEditingPassword] = useState(false);
  const [passwordUpdatedAt, setPasswordUpdatedAt] = useState("Nov 2026");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<SavedAddress | null>(null);
  const [order, setOrder] = useState<DemoOrder | null>(null);
  const [tab, setTab] = useState("All orders");
  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: "Your fresh finds have arrived",
      text: "Order DV-10482 was delivered. We hope you enjoy every bite.",
      read: false,
    },
    {
      id: 2,
      title: "A little thank you: 50 reward points",
      text: "Your last order earned you 50 Dovan points. Keep the goodness going.",
      read: false,
    },
    {
      id: 3,
      title: "Fresh deals, just for you",
      text: "Save up to 25% on this week’s seasonal produce.",
      read: true,
    },
  ]);
  const [tickets, setTickets] = useState([
    {
      id: "TK-102",
      subject: "Delivery timing for my order",
      status: "Resolved",
      date: "Nov 25, 2026",
      message: "Can I update my delivery time?",
    },
  ]);
  const [activeSupportPanel, setActiveSupportPanel] = useState<"chat" | "ticket" | null>(null);
  const [ticketDraft, setTicketDraft] = useState<TicketDraft>({
    subject: "",
    relatedOrder: "General question",
    message: "",
  });
  const [chatTyping, setChatTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => [
    {
      id: 1,
      sender: "support",
      text: "Hi! Welcome to our store. How can we help you today?",
      time: "Just now",
    },
  ]);
  const chatTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    };
  }, []);

  const sendChatMessage = (rawText: string, images?: ChatAttachment[]) => {
    const text = rawText.trim();
    if (!text && (!images || images.length === 0)) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMsg: ChatMessage = {
      id: Date.now(),
      sender: "user",
      text,
      time: now,
      ...(images && images.length > 0 ? { images } : {}),
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setChatTyping(true);

    const lower = text.toLowerCase();
    const latestOrder = orders[0];
    let reply =
      "Thanks for reaching out in this demo preview! You can also open a support ticket anytime for follow-up.";
    if (images && images.length > 0 && !text) {
      reply =
        "Thanks for sharing the photo! Tell us a little more about what happened or include your order ID so we can help.";
    } else if (lower.includes("order") || lower.includes("track")) {
      reply = latestOrder
        ? `Your latest demo order ${latestOrder.id} (${latestOrder.status}) is scheduled for ${latestOrder.address}. You can view full details in My orders.`
        : "You can check all of your orders and delivery statuses under My orders.";
    } else if (lower.includes("refund")) {
      reply =
        "Refunds for cancelled or adjusted demo orders are processed within 3-5 business days to your original payment method.";
    } else if (lower.includes("deliver")) {
      reply =
        "You can select your preferred delivery window during checkout or view live status under My orders.";
    }

    if (chatTimerRef.current) window.clearTimeout(chatTimerRef.current);
    chatTimerRef.current = window.setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "support",
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
      setChatTyping(false);
    }, 500);
  };
  const [ticketDetail, setTicketDetail] = useState<(typeof tickets)[number] | null>(null);
  const [preference, setPreference] = useState({ email: true, sms: false, offers: true });

  return (
    <main className="container-dovan">
      <div className={`support-split-shell ${activeSupportPanel ? "is-chat-open" : ""}`}>
        <div className="support-split-main">
          <div className="account-layout">
        <aside>
          <div className="account-sidebar-user flex gap-3.5 items-center pb-5 mb-4 border-b border-border">
            <span className="w-12 h-12 rounded-full bg-secondary text-primary grid place-items-center text-base font-bold shrink-0">
              {initials}
            </span>
            <div>
              <strong className="text-base font-bold text-foreground block">{profile.name}</strong>
              <p className="text-xs text-muted-foreground mt-0.5">Dovan community member</p>
            </div>
          </div>
          <nav className="account-nav">
            {accountPages.map(([id, label, Icon]) => (
              <Link href={`/account/${id}`} className={section === id ? "active" : ""} key={id}>
                <Icon size={17} />
                {label}
              </Link>
            ))}
          </nav>
          <nav
            aria-label="Account sections"
            className="flex md:hidden w-full max-w-full gap-2 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {accountPages.map(([id, label, Icon]) => {
              const active = section === id;
              return (
                <Link
                  key={id}
                  href={`/account/${id}`}
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium shrink-0 transition-colors ${
                    active
                      ? "bg-secondary text-primary border-primary/25 font-semibold"
                      : "bg-background text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  <Icon size={13} />
                  {label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <section>
          <h1 className="page-title !text-xl md:!text-[32px]">
            {accountPages.find((p) => p[0] === section)?.[1] ?? "My account"}
          </h1>
          <p className="page-subtitle mb-4 md:mb-5">
            {section === "favorites"
              ? "A little collection of the things you love."
              : section === "rewards"
                ? "Exclusive promo codes, seasonal deals, and member offers."
                : "Your everyday details, all in one place."}
          </p>

          {section === "orders" && (
            <div className="tabs !mt-0 !mb-5 shrink-0">
              {["All orders", "Preparing", "Delivered"].map((t) => (
                <button
                  type="button"
                  key={t}
                  className={tab === t ? "active" : ""}
                  onClick={() => setTab(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          )}

          <div className="account-scroll">
            {section === "profile" ? (
              <div className="space-y-6 md:space-y-8">
                <div className="pb-5 md:pb-6 border-b border-border flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 md:gap-4 min-w-0">
                    <span className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-secondary text-primary grid place-items-center text-base md:text-xl font-bold shrink-0">
                      {initials}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base md:text-xl font-bold text-foreground truncate">
                          {profile.name}
                        </h2>
                        <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-secondary text-primary text-[10.5px] font-semibold">
                          Member since Nov 2026
                        </span>
                      </div>
                      <p className="text-xs md:text-sm text-muted-foreground mt-0.5 truncate">
                        {profile.email}
                        <span className="hidden sm:inline"> · {profile.phone}</span>
                      </p>
                    </div>
                  </div>
                  <Button asChild variant="outline" size="sm" className="shrink-0">
                    <Link href="/account/settings">
                      <Pencil size={13} />
                      <span className="hidden sm:inline">Edit profile</span>
                      <span className="sm:hidden">Edit</span>
                    </Link>
                  </Button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-6 pb-6 md:pb-8 border-b border-border">
                  <Link
                    href="/account/orders"
                    className="group block min-w-0 rounded-xl border border-border bg-white p-3.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:pr-6 sm:border-r sm:border-border"
                  >
                    <div className="flex items-center justify-between gap-2 text-muted-foreground text-xs font-medium">
                      <span className="truncate">Total orders</span>
                      <ShoppingBag size={15} className="text-primary shrink-0 sm:w-4 sm:h-4" />
                    </div>
                    <strong className="block text-xl sm:text-2xl font-bold text-foreground mt-2">
                      {orders.length}
                    </strong>
                    <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-primary mt-1.5 sm:mt-2 group-hover:underline">
                      View orders <ArrowRight size={12} />
                    </span>
                  </Link>

                  <Link
                    href="/account/favorites"
                    className="group block min-w-0 rounded-xl border border-border bg-white p-3.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 sm:pr-6 sm:border-r sm:border-border"
                  >
                    <div className="flex items-center justify-between gap-2 text-muted-foreground text-xs font-medium">
                      <span className="truncate">Favorites</span>
                      <Heart size={15} className="text-primary shrink-0 sm:w-4 sm:h-4" />
                    </div>
                    <strong className="block text-xl sm:text-2xl font-bold text-foreground mt-2">
                      {favorites.length}
                    </strong>
                    <span className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-medium text-primary mt-1.5 sm:mt-2 group-hover:underline">
                      Saved items <ArrowRight size={12} />
                    </span>
                  </Link>

                  <Link
                    href="/account/rewards"
                    className="group col-span-2 sm:col-span-1 block min-w-0 rounded-xl border border-border bg-white p-3.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0"
                  >
                    <div className="flex items-center justify-between gap-2 text-muted-foreground text-xs font-medium">
                      <span className="truncate">Promotions &amp; offers</span>
                      <Gift size={15} className="text-primary shrink-0 sm:w-4 sm:h-4" />
                    </div>
                    <strong className="block text-xl sm:text-2xl font-bold text-foreground mt-2">
                      {points.toLocaleString()}{" "}
                      <span className="text-xs font-medium text-muted-foreground">pts</span>
                    </strong>
                    <div className="mt-2.5 h-1.5 rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, Math.round((points / 2000) * 100))}%` }}
                      />
                    </div>
                  </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-foreground">Latest order</h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Your most recent delivery status
                        </p>
                      </div>
                      <Link
                        href="/account/orders"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        All orders <ArrowRight size={13} />
                      </Link>
                    </div>

                    {orders[0] ? (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <strong className="text-sm font-bold text-foreground">
                                {orders[0].id}
                              </strong>
                              <Status value={orders[0].status} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              Placed on {orders[0].date} · {orders[0].items.length}{" "}
                              {orders[0].items.length === 1 ? "item" : "items"} ·{" "}
                              {orders[0].payment}
                            </p>
                          </div>
                          <strong className="text-base font-bold text-foreground">
                            {money(orders[0].total)}
                          </strong>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          {["Confirmed", "Preparing", "Delivered"].map((step, i) => {
                            const currentStep =
                              orders[0]?.status === "Delivered"
                                ? 2
                                : orders[0]?.status === "Preparing"
                                  ? 1
                                  : 0;
                            const done = i <= currentStep;
                            return (
                              <div key={step} className="space-y-1.5">
                                <div
                                  className={`h-1.5 rounded-full ${
                                    done ? "bg-primary" : "bg-muted"
                                  }`}
                                />
                                <span
                                  className={
                                    done ? "font-semibold text-foreground" : "text-muted-foreground"
                                  }
                                >
                                  {step}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground py-4">
                        You haven&apos;t placed an order yet.
                      </p>
                    )}
                  </div>

                  <div className="lg:col-span-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          Delivery &amp; contact
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Default shipping details
                        </p>
                      </div>
                      <Link
                        href="/account/addresses"
                        className="text-xs font-semibold text-primary hover:underline"
                      >
                        Manage
                      </Link>
                    </div>

                    <dl className="divide-y divide-border border-t border-border text-xs">
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-muted-foreground">Default city</dt>
                        <dd className="font-semibold text-foreground">{location}</dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-muted-foreground shrink-0">Primary address</dt>
                        <dd className="font-semibold text-foreground text-right min-w-0 break-words">
                          {addresses[0]?.address ?? "Not set"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 py-3">
                        <dt className="text-muted-foreground">Contact phone</dt>
                        <dd className="font-semibold text-foreground">{profile.phone}</dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            ) : section === "addresses" ? (
              <>
                <div className="flex justify-between mb-5">
                  <p className="text-xs text-muted-foreground">Your favorite delivery spots.</p>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingAddress(null);
                      setAddressModalOpen(true);
                    }}
                  >
                    <Plus />
                    Add address
                  </Button>
                </div>
                {addresses.map((a, idx) => (
                  <div key={a.id} className="record-card">
                    <div className="flex justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-3">
                          <MapPin size={17} className="text-primary" />
                          <h3>{a.label}</h3>
                          {idx === 0 && <span className="status">Default</span>}
                        </div>
                        <p className="text-sm mt-4">{a.name}</p>
                        <p className="text-xs text-muted-foreground mt-2">{a.address}</p>
                        <p className="text-xs text-muted-foreground mt-2">{a.phone}</p>
                        {idx !== 0 && (
                          <button
                            type="button"
                            className="text-xs font-semibold text-primary mt-3"
                            onClick={() => {
                              setAddresses((old) => [a, ...old.filter((x) => x.id !== a.id)]);
                              toast.success(`${a.label} set as default.`);
                            }}
                          >
                            Set as default
                          </button>
                        )}
                      </div>
                      <div className="flex items-start gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Edit address"
                          onClick={() => {
                            setEditingAddress(a);
                            setAddressModalOpen(true);
                          }}
                        >
                          <Pencil />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label="Remove address"
                          onClick={() => setAddresses(addresses.filter((x) => x.id !== a.id))}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </>
            ) : section === "favorites" ? (
              favorites.length ? (
                <ProductGrid products={products.filter((p) => favorites.includes(p.id))} />
              ) : (
                <Empty
                  title="Your favorites are waiting"
                  text="Tap the heart on a product to keep your favorite fresh finds here."
                  icon={Heart}
                />
              )
            ) : section === "orders" ? (
              (() => {
                const visibleOrders = orders.filter(
                  (o) => tab === "All orders" || o.status === tab,
                );
                if (!visibleOrders.length) {
                  return (
                    <Empty
                      title="No orders here yet"
                      text="Orders matching this status will appear right here."
                      icon={ShoppingBag}
                    />
                  );
                }
                return (
                  <div
                    className={order ? "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" : ""}
                  >
                    <div
                      className={
                        order
                          ? "hidden lg:flex lg:flex-col gap-3.5 lg:col-span-5"
                          : "grid grid-cols-1 md:grid-cols-2 gap-5"
                      }
                    >
                      {visibleOrders.map((o) => {
                        const active = order?.id === o.id;
                        const resolvedItems = o.items
                          .map((item) => {
                            const p = products.find((prod) => prod.id === item.id);
                            return p ? { ...item, product: p } : null;
                          })
                          .filter((x): x is NonNullable<typeof x> => Boolean(x));
                        const itemNames = resolvedItems
                          .slice(0, 2)
                          .map((x) => x.product.name)
                          .join(", ");
                        const extraCount = Math.max(0, resolvedItems.length - 3);

                        return (
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setOrder(active ? null : o)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setOrder(active ? null : o);
                              }
                            }}
                            className={`group rounded-xl border bg-white p-5 flex flex-col justify-between gap-4 cursor-pointer transition-all ${
                              active
                                ? "border-primary bg-white ring-1 ring-primary/20"
                                : "border-border hover:border-foreground/25 hover:shadow-sm"
                            }`}
                            key={o.id}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <strong className="text-sm font-bold text-foreground tracking-tight">
                                  {o.id}
                                </strong>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {o.date} · {o.items.length}{" "}
                                  {o.items.length === 1 ? "item" : "items"}
                                </p>
                              </div>
                              <Status value={o.status} />
                            </div>

                            <div className="space-y-2.5">
                              <div className="flex items-center gap-2">
                                {resolvedItems.slice(0, 3).map(({ product: p }) => (
                                  <div
                                    key={p.id}
                                    className="w-12 h-12 rounded-lg bg-white border border-border/60 p-1.5 flex items-center justify-center shrink-0"
                                  >
                                    <img
                                      src={productImages[p.image]}
                                      alt={p.name}
                                      width={40}
                                      height={40}
                                      className="w-full h-full object-contain"
                                    />
                                  </div>
                                ))}
                                {extraCount > 0 && (
                                  <span className="w-12 h-12 rounded-lg bg-white border border-dashed border-border text-xs font-semibold text-muted-foreground flex items-center justify-center shrink-0">
                                    +{extraCount}
                                  </span>
                                )}
                              </div>
                              {itemNames && (
                                <p className="text-xs text-muted-foreground truncate">
                                  {itemNames}
                                  {resolvedItems.length > 2
                                    ? ` +${resolvedItems.length - 2} more`
                                    : ""}
                                </p>
                              )}
                            </div>

                            <div className="flex items-end justify-between gap-3 pt-3.5 border-t border-border">
                              <div>
                                <span className="block text-[11px] text-muted-foreground">
                                  {o.payment}
                                </span>
                                <strong className="text-base font-bold text-foreground">
                                  {money(o.total)}
                                </strong>
                              </div>
                              {!order && (
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary group-hover:translate-x-0.5 transition-transform">
                                  View details <ArrowRight size={13} />
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {order && (
                      <div className="lg:col-span-7 lg:sticky lg:top-0 min-w-0 space-y-4 animate-in slide-in-from-right-4 fade-in duration-200">
                        <div className="flex items-start justify-between gap-3 pb-3 border-b border-border">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <h3 className="text-lg sm:text-xl font-bold text-foreground">
                                {order.id}
                              </h3>
                              <Status value={order.status} />
                            </div>
                            <p className="text-xs text-muted-foreground mt-1">
                              {order.date} · {order.items.length}{" "}
                              {order.items.length === 1 ? "item" : "items"} · {order.payment}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="p-1.5 rounded-md text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                            aria-label="Close order details"
                            onClick={() => setOrder(null)}
                          >
                            <ArrowLeft size={16} />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          {["Confirmed", "Preparing", "Delivered"].map((step, i) => {
                            const currentStep =
                              order.status === "Delivered"
                                ? 2
                                : order.status === "Preparing"
                                  ? 1
                                  : 0;
                            const done = i <= currentStep;
                            return (
                              <div key={step} className="flex items-center gap-2 flex-1 min-w-0">
                                <span
                                  className={`h-2 w-2 rounded-full shrink-0 ${
                                    done ? "bg-primary" : "bg-border"
                                  }`}
                                />
                                <span
                                  className={`truncate ${
                                    done ? "font-semibold text-foreground" : "text-muted-foreground"
                                  }`}
                                >
                                  {step}
                                </span>
                                {i < 2 && (
                                  <span
                                    className={`h-px flex-1 ${
                                      i < currentStep ? "bg-primary" : "bg-border"
                                    }`}
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="divide-y divide-border border-t border-border">
                          {order.items.map((item) => {
                            const p = products.find((x) => x.id === item.id);
                            return p ? (
                              <div key={item.id} className="flex gap-3 items-center py-2.5">
                                <img
                                  src={productImages[p.image]}
                                  alt={p.name}
                                  width={44}
                                  height={44}
                                  className="w-11 h-11 object-contain rounded bg-white border border-border/60 p-1 shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-semibold text-foreground truncate">
                                    {p.name}
                                  </p>
                                  <p className="text-xs text-muted-foreground mt-0.5">
                                    {p.unit} × {item.quantity}
                                  </p>
                                </div>
                                <strong className="text-sm font-semibold text-foreground shrink-0">
                                  {money(p.price * item.quantity)}
                                </strong>
                              </div>
                            ) : null;
                          })}
                        </div>

                        <dl className="space-y-2 pt-3 border-t border-border text-sm">
                          <div className="flex flex-wrap justify-between gap-2 text-xs">
                            <dt className="text-muted-foreground">Delivery address</dt>
                            <dd className="font-medium text-foreground text-right">
                              {order.address}
                            </dd>
                          </div>
                          <div className="flex flex-wrap justify-between gap-2 text-xs">
                            <dt className="text-muted-foreground">Payment</dt>
                            <dd className="font-medium text-foreground text-right">
                              {order.payment}
                            </dd>
                          </div>
                          <div className="flex justify-between gap-4 pt-2.5 border-t border-border font-bold text-base">
                            <dt>Total</dt>
                            <dd>{money(order.total)}</dd>
                          </div>
                        </dl>

                        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              order.items.forEach((item) => add(item.id, item.quantity));
                              toast.success(`Added items from ${order.id} to your cart`);
                            }}
                          >
                            <RotateCcw size={14} />
                            Reorder items
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              const lines = [
                                `DOVAN RECEIPT | ${order.id}`,
                                `Date: ${order.date}`,
                                `Status: ${order.status}`,
                                `Delivery: ${order.address}`,
                                `Payment: ${order.payment}`,
                                "",
                                "Items:",
                                ...order.items.map((item) => {
                                  const p = products.find((x) => x.id === item.id);
                                  return p
                                    ? `- ${p.name} (${p.unit}) x${item.quantity}: ${money(p.price * item.quantity)}`
                                    : `- ${item.id} x${item.quantity}`;
                                }),
                                "",
                                `Total: ${money(order.total)}`,
                              ];
                              const blob = new Blob([lines.join("\n")], {
                                type: "text/plain;charset=utf-8",
                              });
                              const url = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = url;
                              a.download = `dovan-receipt-${order.id}.txt`;
                              a.click();
                              URL.revokeObjectURL(url);
                              toast.success(`Receipt downloaded for ${order.id}`);
                            }}
                          >
                            <Download size={14} />
                            Download receipt
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()
            ) : section === "notifications" ? (
              <>
                <div className="flex justify-end mb-3">
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => {
                      setNotifications(notifications.map((n) => ({ ...n, read: true })));
                      toast.success("All notifications marked as read.");
                    }}
                  >
                    Mark all as read
                    <Check />
                  </Button>
                </div>
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    className={`record-card flex items-start gap-4 ${!n.read ? "bg-secondary" : ""}`}
                  >
                    <Bell size={19} className="text-primary flex-shrink-0" />
                    <div className="flex-1">
                      <h3>{n.title}</h3>
                      <p className="text-xs text-muted-foreground mt-2 leading-6">{n.text}</p>
                      {!n.read && (
                        <Button
                          variant="link"
                          size="sm"
                          className="px-0 mt-2"
                          onClick={() =>
                            setNotifications(
                              notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)),
                            )
                          }
                        >
                          Mark as read
                        </Button>
                      )}
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Dismiss notification"
                      onClick={() => setNotifications(notifications.filter((x) => x.id !== n.id))}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                ))}
              </>
            ) : section === "rewards" ? (
              <div className="space-y-6">
                <div className="bg-secondary p-5 sm:p-7 rounded-xl flex flex-col sm:flex-row justify-between gap-4 items-start sm:items-center">
                  <div>
                    <span className="text-[11px] text-primary font-semibold uppercase tracking-wide">
                      Active member offers
                    </span>
                    <h2 className="text-xl sm:text-2xl font-bold text-foreground mt-1.5">
                      Save more on your fresh basket
                    </h2>
                    <p className="text-xs text-muted-foreground mt-1.5 max-w-md leading-5">
                      Paste a promo code below to activate a discount or claim bonus points.
                    </p>
                  </div>
                  <Button asChild size="sm" className="shrink-0">
                    <Link href="/shop?deals=true">
                      Shop deals
                      <ArrowRight size={14} />
                    </Link>
                  </Button>
                </div>

                <div className="rounded-xl border border-border bg-white p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-foreground">Redeem an offer code</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Enter or paste any promo code to apply it to your cart or claim a bonus.
                      </p>
                    </div>
                    {appliedPromo && (
                      <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-primary text-xs font-semibold">
                        Active: {appliedPromo}
                        <button
                          type="button"
                          className="text-primary/80 hover:text-primary cursor-pointer"
                          aria-label="Remove applied offer"
                          onClick={() => {
                            setAppliedPromo(null);
                            toast.info("Offer code removed.");
                          }}
                        >
                          ×
                        </button>
                      </span>
                    )}
                  </div>
                  <form
                    className="flex flex-col sm:flex-row gap-2.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      const res = applyPromo(promoInput);
                      if (res.ok) {
                        toast.success(res.message);
                        setPromoInput("");
                      } else {
                        toast.error(res.message);
                      }
                    }}
                  >
                    <input
                      aria-label="Offer code"
                      placeholder="Paste offer code (e.g. FRESH20, WELCOME100, BONUS200)"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                      className="flex-1 uppercase tracking-wider text-xs"
                    />
                    <Button type="submit" className="shrink-0 sm:px-6">
                      Apply code
                    </Button>
                  </form>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {PROMO_OFFERS.map((offer) => {
                    const isActive = appliedPromo === offer.code;
                    const isClaimed = claimedBonusCodes.includes(offer.code);
                    return (
                      <div
                        key={offer.code}
                        className={`rounded-xl border bg-white p-5 flex flex-col justify-between gap-4 transition-colors ${
                          isActive ? "border-primary" : "border-border"
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="status">{offer.badge}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {offer.expiry}
                            </span>
                          </div>
                          <h3 className="text-sm font-bold text-foreground mt-3">{offer.title}</h3>
                          <p className="text-xs text-muted-foreground mt-1.5 leading-5">
                            {offer.desc}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
                          <code className="px-2.5 py-1 rounded bg-muted text-xs font-bold tracking-wider text-foreground">
                            {offer.code}
                          </code>
                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(offer.code);
                                  toast.success(`Promo code ${offer.code} copied.`);
                                } catch {
                                  toast.info(`Promo code: ${offer.code}`);
                                }
                              }}
                            >
                              <Copy size={13} />
                              Copy
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={isActive || isClaimed ? "secondary" : "default"}
                              disabled={isActive || isClaimed}
                              onClick={() => {
                                const res = applyPromo(offer.code);
                                if (res.ok) toast.success(res.message);
                                else toast.error(res.message);
                              }}
                            >
                              {isActive ? "Applied" : isClaimed ? "Claimed" : "Apply"}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : section === "referrals" ? (
              <>
                <div className="bg-peach p-8 rounded-lg">
                  <UsersRound size={35} className="text-primary" />
                  <h2 className="text-2xl mt-5">Good things are better shared.</h2>
                  <p className="text-sm text-muted-foreground mt-4 max-w-lg leading-7">
                    Invite a friend to Dovan. When they place their first order, you both receive
                    200 demo reward points.
                  </p>
                  <div className="flex gap-3 mt-6 max-w-sm">
                    <input aria-label="Referral code" value="DOVAN-ABISHEK" readOnly />
                    <Button
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText("DOVAN-ABISHEK");
                          toast.success("Referral code copied.");
                        } catch {
                          toast.info("Your referral code: DOVAN-ABISHEK");
                        }
                      }}
                    >
                      <Copy />
                      Copy
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  {[
                    ["Friends invited", "3"],
                    ["Successful referrals", "2"],
                    ["Points earned", "400"],
                  ].map(([label, val]) => (
                    <div className="record-card" key={label}>
                      <p className="text-[10px] text-muted-foreground">{label}</p>
                      <strong className="text-xl block mt-3">{val}</strong>
                    </div>
                  ))}
                </div>
              </>
            ) : section === "support" ? (
              <>
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                  <p className="text-sm text-muted-foreground">
                    A little help, whenever you need it.
                  </p>
                  <div className="flex items-center gap-2.5">
                    <Button
                      variant="outline"
                      className="shadow-none"
                      onClick={() => setActiveSupportPanel("chat")}
                    >
                      <MessageCircle />
                      Live chat
                    </Button>
                    <Button onClick={() => setActiveSupportPanel("ticket")}>
                      <Plus />
                      New ticket
                    </Button>
                  </div>
                </div>
                {tickets.map((t) => (
                  <div
                    className="record-card flex flex-wrap items-center justify-between gap-4 hover:border-primary/50 transition-colors"
                    key={t.id}
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="font-semibold text-foreground">{t.subject}</h3>
                        <Status value={t.status} />
                      </div>
                      <p className="text-xs text-muted-foreground truncate max-w-xl">{t.message}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {t.id} · {t.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                      onClick={() => setTicketDetail(t)}
                    >
                      Open ticket
                      <ArrowRight size={13} />
                    </button>
                  </div>
                ))}
                <h3 className="text-lg mt-8 mb-4">Common questions</h3>
                {[
                  [
                    "When will my order arrive?",
                    "Select your preferred delivery window during checkout. You can see the status of your order under My orders.",
                  ],
                  [
                    "Can I change my delivery address?",
                    "Your saved addresses can be managed in your account. Contact us about any changes to an order already placed.",
                  ],
                  [
                    "What if something isn’t fresh?",
                    "We care about your experience. Open a support ticket with the order number and our demo support team will help.",
                  ],
                ].map(([q, a]) => (
                  <details key={q} className="py-4 border-b border-border">
                    <summary className="text-sm cursor-pointer font-medium">{q}</summary>
                    <p className="text-xs text-muted-foreground leading-6 mt-3">{a}</p>
                  </details>
                ))}
              </>
            ) : (
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
                <div className="xl:col-span-7 space-y-8">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          Personal information
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Your account identity and default delivery city.
                        </p>
                      </div>
                      {!editingProfile && (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                          onClick={() => {
                            setDraftProfile(profile);
                            setDraftLocation(location);
                            setEditingProfile(true);
                          }}
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      )}
                    </div>

                    {!editingProfile ? (
                      <dl className="divide-y divide-border border-y border-border text-sm">
                        {[
                          ["Full name", profile.name],
                          ["Email address", profile.email],
                          ["Phone number", profile.phone],
                          ["Delivery city", location],
                        ].map(([label, value]) => (
                          <div key={label} className="flex justify-between gap-4 py-3.5">
                            <dt className="text-foreground font-bold">{label}</dt>
                            <dd className="font-semibold text-foreground text-right">{value}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          setProfile(draftProfile);
                          setLocation(draftLocation);
                          setEditingProfile(false);
                          toast.success("Personal information updated.");
                        }}
                      >
                        <div className="form-grid">
                          {(
                            [
                              ["name", "Full name", "text"],
                              ["email", "Email address", "email"],
                              ["phone", "Phone number", "text"],
                            ] as const
                          ).map(([key, label, type]) => (
                            <label key={key} className="form-field">
                              {label}
                              <input
                                required
                                type={type}
                                value={draftProfile[key]}
                                onChange={(e) =>
                                  setDraftProfile({ ...draftProfile, [key]: e.target.value })
                                }
                                {...(key === "phone" ? { pattern: "[0-9]{10}" } : { minLength: 2 })}
                              />
                            </label>
                          ))}
                          <label className="form-field">
                            Delivery city
                            <select
                              value={draftLocation}
                              onChange={(e) => setDraftLocation(e.target.value)}
                            >
                              {["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"].map((city) => (
                                <option key={city} value={city}>
                                  {city}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                        <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-border">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                              setDraftProfile(profile);
                              setDraftLocation(location);
                              setEditingProfile(false);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={
                              draftProfile.name === profile.name &&
                              draftProfile.email === profile.email &&
                              draftProfile.phone === profile.phone &&
                              draftLocation === location
                            }
                          >
                            Save changes
                            <Check size={15} />
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-3 mb-4">
                      <div>
                        <h3 className="text-base font-bold text-foreground">
                          Password &amp; security
                        </h3>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Keep your demo account password updated.
                        </p>
                      </div>
                      {!editingPassword && (
                        <button
                          type="button"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer shrink-0"
                          onClick={() => setEditingPassword(true)}
                        >
                          <Lock size={13} />
                          Change password
                        </button>
                      )}
                    </div>

                    {!editingPassword ? (
                      <dl className="divide-y divide-border border-y border-border text-sm">
                        <div className="flex justify-between gap-4 py-3.5">
                          <dt className="text-foreground font-bold">Password</dt>
                          <dd className="font-semibold text-foreground tracking-widest">
                            ••••••••••••
                          </dd>
                        </div>
                        <div className="flex justify-between gap-4 py-3.5">
                          <dt className="text-foreground font-bold">Last updated</dt>
                          <dd className="font-semibold text-foreground">{passwordUpdatedAt}</dd>
                        </div>
                      </dl>
                    ) : (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (newPassword.length < 8) {
                            toast.error("New password must be at least 8 characters.");
                            return;
                          }
                          if (newPassword !== confirmPassword) {
                            toast.error("New passwords do not match.");
                            return;
                          }
                          setCurrentPassword("");
                          setNewPassword("");
                          setConfirmPassword("");
                          setShowPasswords(false);
                          setEditingPassword(false);
                          setPasswordUpdatedAt("Just now");
                          toast.success("Password updated.");
                        }}
                      >
                        <div className="space-y-4">
                          <label className="form-field">
                            Current password
                            <input
                              required
                              type={showPasswords ? "text" : "password"}
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Enter current password"
                            />
                          </label>
                          <div className="form-grid">
                            <label className="form-field">
                              New password
                              <input
                                required
                                minLength={8}
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Minimum 8 characters"
                              />
                            </label>
                            <label className="form-field">
                              Confirm new password
                              <input
                                required
                                minLength={8}
                                type={showPasswords ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter new password"
                              />
                            </label>
                          </div>
                          <button
                            type="button"
                            className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
                            onClick={() => setShowPasswords(!showPasswords)}
                          >
                            {showPasswords ? <EyeOff size={14} /> : <Eye size={14} />}
                            {showPasswords ? "Hide passwords" : "Show passwords"}
                          </button>
                          {confirmPassword.length > 0 && newPassword !== confirmPassword && (
                            <p className="text-xs text-destructive">Passwords do not match.</p>
                          )}
                        </div>
                        <div className="mt-6 flex justify-end gap-2 pt-4 border-t border-border">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => {
                              setCurrentPassword("");
                              setNewPassword("");
                              setConfirmPassword("");
                              setShowPasswords(false);
                              setEditingPassword(false);
                            }}
                          >
                            Cancel
                          </Button>
                          <Button
                            type="submit"
                            disabled={
                              !currentPassword ||
                              newPassword.length < 8 ||
                              newPassword !== confirmPassword
                            }
                          >
                            Update password
                            <Check size={15} />
                          </Button>
                        </div>
                      </form>
                    )}
                  </div>
                </div>

                <div className="xl:col-span-5">
                  <h3 className="text-base font-bold text-foreground mb-1">
                    Notification preferences
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    Changes apply immediately to your demo account.
                  </p>
                  {[
                    ["email", "Order updates by email"],
                    ["sms", "Delivery updates by SMS"],
                    ["offers", "Fresh deals and special offers"],
                  ].map(([key, label]) => {
                    const k = key as keyof typeof preference;
                    return (
                      <label
                        className="flex items-center justify-between border-b border-border py-4 text-sm cursor-pointer"
                        key={key}
                      >
                        <span>{label}</span>
                        <input
                          type="checkbox"
                          checked={preference[k]}
                          onChange={(e) => {
                            setPreference({ ...preference, [k]: e.target.checked });
                            toast.success(`${label} ${e.target.checked ? "enabled" : "disabled"}`);
                          }}
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {activeSupportPanel && (
            <RightSupportPanel
              ariaLabel={
                activeSupportPanel === "chat" ? "Customer Support" : "Create Support Ticket"
              }
              onClose={() => setActiveSupportPanel(null)}
            >
              {activeSupportPanel === "chat" ? (
                <LiveChatContent
                  messages={chatMessages}
                  typing={chatTyping}
                  onClose={() => setActiveSupportPanel(null)}
                  onSend={sendChatMessage}
                />
              ) : (
                <NewTicketContent
                  draft={ticketDraft}
                  orders={orders}
                  onChangeDraft={setTicketDraft}
                  onClose={() => setActiveSupportPanel(null)}
                  onSubmitTicket={(submitted) => {
                    setTickets((prev) => [
                      {
                        id: `TK-${103 + prev.length}`,
                        subject: submitted.subject,
                        status: "Open",
                        date: new Date().toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }),
                        message:
                          submitted.relatedOrder && submitted.relatedOrder !== "General question"
                            ? `[${submitted.relatedOrder}] ${submitted.message}`
                            : submitted.message,
                      },
                      ...prev,
                    ]);
                    setTicketDraft({
                      subject: "",
                      relatedOrder: "General question",
                      message: "",
                    });
                    setActiveSupportPanel(null);
                    toast.success("Your support ticket has been created.");
                  }}
                />
              )}
            </RightSupportPanel>
          )}
        </AnimatePresence>
      </div>

      {addressModalOpen && (
        <AddressModal
          initialAddress={editingAddress}
          defaultName={profile.name}
          defaultPhone={profile.phone}
          onClose={() => {
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
          onSave={(payload, existingId) => {
            if (existingId !== undefined) {
              setAddresses((prev) =>
                prev.map((item) =>
                  item.id === existingId ? { ...payload, id: existingId } : item,
                ),
              );
              toast.success("Delivery address updated.");
            } else {
              setAddresses((prev) => [...prev, { ...payload, id: Date.now() }]);
              toast.success("Delivery address saved.");
            }
            setAddressModalOpen(false);
            setEditingAddress(null);
          }}
        />
      )}

      {ticketDetail && (
        <Modal title={ticketDetail.subject} close={() => setTicketDetail(null)}>
          <Status value={ticketDetail.status} />
          <div className="bg-muted p-4 rounded-md my-5">
            <p className="text-xs font-semibold">You</p>
            <p className="text-sm mt-2">{ticketDetail.message}</p>
          </div>
          <p className="text-xs text-primary leading-6">
            Dovan support:{" "}
            {ticketDetail.status === "Resolved"
              ? "Your delivery window has been updated. Thank you for reaching out!"
              : "Thanks for your message. Your demo ticket is in our support queue."}
          </p>
        </Modal>
      )}
    </main>
  );
}
