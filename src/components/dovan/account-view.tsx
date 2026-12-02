"use client";

import Link from "next/link";
import { useState } from "react";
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
  ArrowRight,
  Copy,
  Check,
  Pencil,
  Trash2,
  Ticket,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ProductGrid, Empty, Modal, Status } from "@/components/dovan/shared";
import { productImages } from "@/components/dovan/images";
import { useDemo } from "@/lib/dovan/store";
import { money, type DemoOrder } from "@/lib/dovan/catalog";

export const accountPages = [
  ["profile", "My profile", UserRound],
  ["addresses", "Saved addresses", MapPin],
  ["orders", "My orders", ShoppingBag],
  ["favorites", "Favorites", Heart],
  ["notifications", "Notifications", Bell],
  ["rewards", "Dovan rewards", Gift],
  ["rewards-shop", "Rewards shop", Ticket],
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
    setPoints,
    profile,
    setProfile,
    location,
    setLocation,
  } = useDemo();
  const [draftProfile, setDraftProfile] = useState(profile);
  const [draftLocation, setDraftLocation] = useState(location);
  const [editingProfile, setEditingProfile] = useState(false);
  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";
  const [addresses, setAddresses] = useState([
    {
      id: 1,
      label: "Home",
      name: "Abishek Stha",
      address: "House 24, Lazimpat Road, Kathmandu",
      phone: "9841234567",
    },
  ]);
  const [addressModal, setAddressModal] = useState(false);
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
  const [ticketModal, setTicketModal] = useState(false);
  const [ticketDetail, setTicketDetail] = useState<(typeof tickets)[number] | null>(null);
  const [redeemed, setRedeemed] = useState<string[]>([]);
  const [preference, setPreference] = useState({ email: true, sms: false, offers: true });

  return (
    <main className="container-dovan">
      <div className="account-layout">
        <aside>
          <div className="flex gap-3 items-center pb-5 mb-4 border-b border-border">
            <span className="w-10 h-10 rounded-full bg-secondary text-primary grid place-items-center font-semibold">
              {initials}
            </span>
            <div>
              <strong className="text-sm">{profile.name}</strong>
              <p className="text-[10px] text-muted-foreground mt-1">Dovan community member</p>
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
        </aside>

        <section>
          <h1 className="page-title">
            {accountPages.find((p) => p[0] === section)?.[1] ?? "My account"}
          </h1>
          <p className="page-subtitle mb-7">
            {section === "favorites"
              ? "A little collection of the things you love."
              : section === "rewards"
                ? "Every fresh find brings a little more goodness."
                : "Your everyday details, all in one place."}
          </p>

          {section === "profile" ? (
            <div className="space-y-8">
              <div className="pb-6 border-b border-border flex flex-wrap items-center justify-between gap-5">
                <div className="flex items-center gap-4">
                  <span className="w-16 h-16 rounded-full bg-secondary text-primary grid place-items-center text-xl font-bold shrink-0">
                    {initials}
                  </span>
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-xl font-bold text-foreground">{profile.name}</h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary text-primary text-[11px] font-semibold">
                        Member since Nov 2026
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {profile.email} · {profile.phone}
                    </p>
                  </div>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link href="/account/settings">
                    <Pencil size={13} />
                    Edit profile
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pb-8 border-b border-border">
                <Link
                  href="/account/orders"
                  className="group block sm:pr-6 sm:border-r sm:border-border"
                >
                  <div className="flex items-center justify-between text-muted-foreground text-xs font-medium">
                    <span>Total orders</span>
                    <ShoppingBag size={16} className="text-primary" />
                  </div>
                  <strong className="block text-2xl font-bold text-foreground mt-2">
                    {orders.length}
                  </strong>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary mt-2 group-hover:underline">
                    View order history <ArrowRight size={12} />
                  </span>
                </Link>

                <Link
                  href="/account/favorites"
                  className="group block sm:pr-6 sm:border-r sm:border-border"
                >
                  <div className="flex items-center justify-between text-muted-foreground text-xs font-medium">
                    <span>Saved favorites</span>
                    <Heart size={16} className="text-primary" />
                  </div>
                  <strong className="block text-2xl font-bold text-foreground mt-2">
                    {favorites.length}
                  </strong>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-primary mt-2 group-hover:underline">
                    Browse saved items <ArrowRight size={12} />
                  </span>
                </Link>

                <Link href="/account/rewards" className="group block">
                  <div className="flex items-center justify-between text-muted-foreground text-xs font-medium">
                    <span>Dovan rewards</span>
                    <Gift size={16} className="text-primary" />
                  </div>
                  <strong className="block text-2xl font-bold text-foreground mt-2">
                    {points.toLocaleString()} pts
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
                            {orders[0].items.length === 1 ? "item" : "items"} · {orders[0].payment}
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
                      <h3 className="text-base font-bold text-foreground">Delivery &amp; contact</h3>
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
                      <dt className="text-muted-foreground">Primary address</dt>
                      <dd className="font-semibold text-foreground text-right max-w-[220px]">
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
                <Button size="sm" onClick={() => setAddressModal(true)}>
                  <Plus />
                  Add address
                </Button>
              </div>
              {addresses.map((a) => (
                <div key={a.id} className="record-card">
                  <div className="flex justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <MapPin size={17} className="text-primary" />
                        <h3>{a.label}</h3>
                        {a.id === 1 && <span className="status">Default</span>}
                      </div>
                      <p className="text-sm mt-4">{a.name}</p>
                      <p className="text-xs text-muted-foreground mt-2">{a.address}</p>
                      <p className="text-xs text-muted-foreground mt-2">{a.phone}</p>
                    </div>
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
            <>
              <div className="tabs">
                {["All orders", "Preparing", "Delivered"].map((t) => (
                  <Button
                    key={t}
                    variant="ghost"
                    className={tab === t ? "active" : ""}
                    onClick={() => setTab(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
              {orders
                .filter((o) => tab === "All orders" || o.status === tab)
                .map((o) => (
                  <div className="record-card" key={o.id}>
                    <div className="flex justify-between items-center gap-3">
                      <div>
                        <strong className="text-sm">{o.id}</strong>
                        <p className="text-[10px] text-muted-foreground mt-2">
                          {o.date} · {o.items.length} items
                        </p>
                      </div>
                      <Status value={o.status} />
                    </div>
                    <div className="flex gap-3 items-center mt-5">
                      {o.items.slice(0, 3).map((item) => {
                        const p = products.find((prod) => prod.id === item.id);
                        return p ? (
                          <img
                            key={p.id}
                            src={productImages[p.image]}
                            alt={p.name}
                            width={45}
                            height={45}
                            className="w-11 h-11 object-contain"
                          />
                        ) : null;
                      })}
                      <strong className="ml-auto text-sm">{money(o.total)}</strong>
                      <Button variant="outline" size="sm" onClick={() => setOrder(o)}>
                        View order
                        <ArrowRight />
                      </Button>
                    </div>
                  </div>
                ))}
            </>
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
            <>
              <div className="bg-secondary p-7 rounded-lg flex justify-between gap-5 items-center">
                <div>
                  <span className="text-xs text-primary font-semibold">YOUR DOVAN POINTS</span>
                  <h2 className="text-4xl text-primary mt-3">{points.toLocaleString()}</h2>
                  <p className="text-xs text-muted-foreground mt-3">
                    A little reward for choosing everyday goodness.
                  </p>
                  <Button asChild className="mt-5">
                    <Link href="/account/rewards-shop">
                      Explore rewards
                      <ArrowRight />
                    </Link>
                  </Button>
                </div>
                <Gift size={64} strokeWidth={1.2} className="text-primary" />
              </div>
              <h3 className="text-lg mt-8 mb-5">Your rewards activity</h3>
              {[
                ["Welcome to Dovan", "+1,000 points", "Nov 20"],
                ["Fresh finds, first order", "+200 points", "Nov 24"],
                ["Order DV-10482", "+50 points", "Nov 27"],
              ].map(([title, value, date]) => (
                <div
                  className="flex justify-between border-b border-border py-5 text-xs"
                  key={title}
                >
                  <span>
                    {title}
                    <span className="text-muted-foreground block mt-2">{date}, 2026</span>
                  </span>
                  <strong className="text-primary">{value}</strong>
                </div>
              ))}
            </>
          ) : section === "rewards-shop" ? (
            <>
              <div className="status mb-5">Your balance: {points} points</div>
              <div className="grid sm:grid-cols-3 gap-4">
                {[
                  ["Free delivery", "250", "Save the delivery fee on your next order."],
                  ["Rs. 100 off", "500", "A little treat for your next fresh basket."],
                  ["Rs. 250 off", "1000", "More of the goodness you love."],
                ].map(([title, cost, desc]) => {
                  const amount = Number(cost);
                  const used = redeemed.includes(title ?? "");
                  return (
                    <div className="record-card" key={title}>
                      <Gift size={30} className="text-primary mb-4" />
                      <h3>{title}</h3>
                      <p className="text-xs text-muted-foreground mt-3 leading-6">{desc}</p>
                      <strong className="block mt-5 text-primary text-sm">{cost} points</strong>
                      <Button
                        className="w-full mt-5"
                        variant="outline"
                        disabled={used || points < amount}
                        onClick={() => {
                          setPoints(points - amount);
                          setRedeemed([...redeemed, title ?? ""]);
                          toast.success(`${title} redeemed! Demo reward code: FRESH${amount}`);
                        }}
                      >
                        {used ? "Redeemed" : "Redeem reward"}
                        <Check />
                      </Button>
                    </div>
                  );
                })}
              </div>
            </>
          ) : section === "referrals" ? (
            <>
              <div className="bg-peach p-8 rounded-lg">
                <UsersRound size={35} className="text-primary" />
                <h2 className="text-2xl mt-5">Good things are better shared.</h2>
                <p className="text-sm text-muted-foreground mt-4 max-w-lg leading-7">
                  Invite a friend to Dovan. When they place their first order, you both receive 200
                  demo reward points.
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
              <div className="grid grid-cols-3 gap-4 mt-6">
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
              <div className="flex justify-between items-center mb-6">
                <p className="text-sm text-muted-foreground">
                  A little help, whenever you need it.
                </p>
                <Button onClick={() => setTicketModal(true)}>
                  <Plus />
                  New ticket
                </Button>
              </div>
              {tickets.map((t) => (
                <div className="record-card flex justify-between gap-3" key={t.id}>
                  <div>
                    <h3>{t.subject}</h3>
                    <p className="text-xs text-muted-foreground mt-2">
                      {t.id} · {t.date}
                    </p>
                    <Button
                      variant="link"
                      size="sm"
                      className="px-0 mt-2"
                      onClick={() => setTicketDetail(t)}
                    >
                      View conversation
                      <ArrowRight />
                    </Button>
                  </div>
                  <Status value={t.status} />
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
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="panel xl:col-span-7">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div>
                    <h3 className="text-base font-bold text-foreground">Personal information</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Your account identity and default delivery city.
                    </p>
                  </div>
                  {!editingProfile && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDraftProfile(profile);
                        setDraftLocation(location);
                        setEditingProfile(true);
                      }}
                    >
                      <Pencil size={13} />
                      Edit
                    </Button>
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
                        <dt className="text-muted-foreground font-medium">{label}</dt>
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

              <div className="panel xl:col-span-5">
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
                <label className="form-field mt-5">
                  Preferred language
                  <select
                    onChange={(e) => toast.success(`Language set to ${e.target.value}`)}
                  >
                    <option>English</option>
                    <option>नेपाली</option>
                  </select>
                </label>
                <p className="text-xs text-muted-foreground mt-6">
                  This is a demo account. No real personal data or authentication is used.
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      {addressModal && (
        <Modal title="Add a delivery address" close={() => setAddressModal(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const data = new FormData(e.currentTarget);
              setAddresses([
                ...addresses,
                {
                  id: Date.now(),
                  label: String(data.get("label")),
                  name: String(data.get("name")),
                  address: String(data.get("address")),
                  phone: String(data.get("phone")),
                },
              ]);
              setAddressModal(false);
              toast.success("Delivery address saved.");
            }}
          >
            {[
              ["label", "Address label", "Home or Work"],
              ["name", "Full name", "Your full name"],
              ["address", "Complete address", "Street, area, and city"],
              ["phone", "Phone number", "10-digit number"],
            ].map(([key, label, placeholder]) => (
              <label className="form-field" key={key}>
                {label}
                <input
                  required
                  minLength={2}
                  name={key}
                  placeholder={placeholder}
                  {...(key === "phone" ? { pattern: "[0-9]{10}" } : {})}
                />
              </label>
            ))}
            <Button type="submit" className="w-full">
              Save address
              <Check />
            </Button>
          </form>
        </Modal>
      )}

      {order && (
        <Modal title={`Order ${order.id}`} close={() => setOrder(null)}>
          <div className="flex justify-between items-center mb-5">
            <span className="text-xs text-muted-foreground">{order.date}</span>
            <Status value={order.status} />
          </div>
          {order.items.map((item) => {
            const p = products.find((x) => x.id === item.id);
            return p ? (
              <div key={item.id} className="flex gap-4 items-center py-3 border-b border-border">
                <img
                  src={productImages[p.image]}
                  alt={p.name}
                  width={45}
                  height={45}
                  className="w-12 h-12 object-contain"
                />
                <div className="flex-1">
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {p.unit} × {item.quantity}
                  </p>
                </div>
                <span className="text-xs">{money(p.price * item.quantity)}</span>
              </div>
            ) : null;
          })}
          <div className="summary-row">
            <span>Total</span>
            <strong>{money(order.total)}</strong>
          </div>
          <p className="text-xs text-muted-foreground mt-4">{order.address}</p>
          <p className="text-xs text-muted-foreground mt-2">{order.payment}</p>
          <p className="text-xs text-primary mt-6">
            {order.status === "Delivered"
              ? "Delivered with care. Thank you for shopping with Dovan."
              : "Your order is being carefully prepared for delivery."}
          </p>
        </Modal>
      )}

      {ticketModal && (
        <Modal title="How can we help?" close={() => setTicketModal(false)}>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              const d = new FormData(e.currentTarget);
              setTickets([
                {
                  id: `TK-${103 + tickets.length}`,
                  subject: String(d.get("subject")),
                  status: "Open",
                  date: "Nov 28, 2026",
                  message: String(d.get("message")),
                },
                ...tickets,
              ]);
              setTicketModal(false);
              toast.success("Your support ticket has been created.");
            }}
          >
            <label className="form-field">
              Subject
              <input name="subject" required minLength={5} placeholder="A short description" />
            </label>
            <label className="form-field">
              Related order (optional)
              <select>
                <option>General question</option>
                {orders.map((o) => (
                  <option key={o.id}>{o.id}</option>
                ))}
              </select>
            </label>
            <label className="form-field">
              Message
              <textarea
                name="message"
                required
                minLength={10}
                rows={4}
                placeholder="Tell us a little more..."
              />
            </label>
            <Button type="submit" className="w-full">
              Send message
              <ArrowRight />
            </Button>
          </form>
        </Modal>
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
