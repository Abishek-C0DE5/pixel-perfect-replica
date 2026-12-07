"use client";

import Link from "next/link";
import {
  Bell,
  ChevronRight,
  Heart,
  LifeBuoy,
  MapPin,
  Pencil,
  Settings,
  ShoppingBag,
  Store,
  Ticket,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useDemo } from "@/lib/dovan/store";

type HubItem = {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  badge?: string;
  onClick?: () => void;
};

type HubGroup = {
  title: string;
  items: HubItem[];
};

export function MobileAccountHub() {
  const { profile, orders, favorites, addresses, points, location, setRole } = useDemo();

  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";

  const groups: HubGroup[] = [
    {
      title: "Orders & shopping",
      items: [
        {
          href: "/account/orders",
          label: "My orders",
          description: `${orders.length} ${orders.length === 1 ? "order" : "orders"} · Track & view receipts`,
          icon: ShoppingBag,
          iconBg: "bg-secondary",
          iconColor: "text-primary",
          badge: orders[0]?.status,
        },
        {
          href: "/account/favorites",
          label: "Favorites",
          description: `${favorites.length} saved ${favorites.length === 1 ? "item" : "items"} for quick reorder`,
          icon: Heart,
          iconBg: "bg-peach",
          iconColor: "text-rose-600",
        },
        {
          href: "/account/addresses",
          label: "Saved addresses",
          description: addresses[0]
            ? `Default: ${addresses[0].label} · ${location}`
            : "Add & manage delivery spots",
          icon: MapPin,
          iconBg: "bg-sky",
          iconColor: "text-sky-700",
        },
      ],
    },
    {
      title: "Rewards & updates",
      items: [
        {
          href: "/account/rewards",
          label: "Promotions & offers",
          description: `${points.toLocaleString()} pts · Promo codes & deals`,
          icon: Ticket,
          iconBg: "bg-warning-soft",
          iconColor: "text-amber-700",
        },
        {
          href: "/account/referrals",
          label: "Refer a friend",
          description: "Share invite code & earn bonus points",
          icon: UsersRound,
          iconBg: "bg-lilac",
          iconColor: "text-purple-700",
        },
        {
          href: "/account/notifications",
          label: "Notifications",
          description: "Order updates & fresh deal alerts",
          icon: Bell,
          iconBg: "bg-sage",
          iconColor: "text-emerald-700",
        },
      ],
    },
    {
      title: "Account & support",
      items: [
        {
          href: "/account/personal-info",
          label: "Personal information",
          description: "View your profile, username & contact details",
          icon: UserRound,
          iconBg: "bg-secondary",
          iconColor: "text-primary",
        },
        {
          href: "/account/settings",
          label: "Settings",
          description: "Password & notification preferences",
          icon: Settings,
          iconBg: "bg-muted",
          iconColor: "text-foreground",
        },
        {
          href: "/account/support",
          label: "Help & support",
          description: "Live chat & support tickets",
          icon: LifeBuoy,
          iconBg: "bg-secondary",
          iconColor: "text-primary",
        },
      ],
    },
    {
      title: "Workspace",
      items: [
        {
          href: "/seller/overview",
          label: "Seller workspace",
          description: "Manage store products, orders & insights",
          icon: Store,
          iconBg: "bg-sage",
          iconColor: "text-primary",
          onClick: () => setRole("Seller"),
        },
      ],
    },
  ];

  return (
    <div className="md:hidden -mx-4 px-4 pt-3 pb-8 bg-white min-h-[calc(100dvh-132px)] space-y-5">
      {/* Profile Header Card */}
      <section
        aria-label="Profile overview"
        className="rounded-2xl bg-white border border-border/80 shadow-[0_2px_10px_rgba(16,24,40,0.04)] p-4"
      >
        <div className="flex items-center gap-3.5">
          <Link
            href="/account/edit-profile"
            aria-label="Edit profile"
            className="relative shrink-0 group"
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="w-16 h-16 rounded-full object-cover ring-2 ring-primary/10 transition-transform duration-150 group-active:scale-95"
              />
            ) : (
              <span className="w-16 h-16 rounded-full bg-secondary text-primary grid place-items-center text-xl font-bold ring-2 ring-primary/10 transition-transform duration-150 group-active:scale-95">
                {initials}
              </span>
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-primary text-primary-foreground grid place-items-center shadow-sm ring-2 ring-white">
              <Pencil size={11} />
            </span>
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-foreground truncate">{profile.name}</h1>
            </div>
            <p className="text-xs text-muted-foreground truncate mt-0.5">{profile.email}</p>
            <div className="flex flex-wrap items-center gap-1.5 mt-2">
              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary text-primary text-[10.5px] font-semibold">
                Member since Nov 2026
              </span>
              <span className="text-[11px] text-muted-foreground">{profile.phone}</span>
            </div>
          </div>

          <Link
            href="/account/personal-info"
            aria-label="View personal information"
            className="w-8 h-8 rounded-full bg-muted/80 text-muted-foreground grid place-items-center shrink-0 active:scale-95 transition-transform"
          >
            <ChevronRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-3 divide-x divide-border/70 border-t border-border/70 mt-4 pt-3 text-center">
          <Link
            href="/account/orders"
            className="px-1 py-0.5 rounded-lg active:bg-muted/60 transition-colors"
          >
            <strong className="block text-base font-bold text-foreground">{orders.length}</strong>
            <span className="text-[11px] text-muted-foreground">Orders</span>
          </Link>
          <Link
            href="/account/favorites"
            className="px-1 py-0.5 rounded-lg active:bg-muted/60 transition-colors"
          >
            <strong className="block text-base font-bold text-foreground">
              {favorites.length}
            </strong>
            <span className="text-[11px] text-muted-foreground">Favorites</span>
          </Link>
          <Link
            href="/account/rewards"
            className="px-1 py-0.5 rounded-lg active:bg-muted/60 transition-colors"
          >
            <strong className="block text-base font-bold text-primary">
              {points.toLocaleString()}
            </strong>
            <span className="text-[11px] text-muted-foreground">Points</span>
          </Link>
        </div>
      </section>

      {/* Grouped Account Sections */}
      {groups.map((group) => (
        <div key={group.title}>
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground px-1 mb-2">
            {group.title}
          </h2>
          <div className="rounded-2xl bg-white border border-border/80 shadow-[0_1px_4px_rgba(16,24,40,0.03)] divide-y divide-border/60 overflow-hidden">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={item.onClick}
                  className="flex items-center gap-3.5 px-4 py-3.5 transition-colors duration-150 hover:bg-muted/40 active:bg-muted/70"
                >
                  <span
                    className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} grid place-items-center shrink-0`}
                  >
                    <Icon size={18} strokeWidth={1.9} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-foreground truncate">
                        {item.label}
                      </span>
                      {item.badge && (
                        <span className="px-2 py-0.5 rounded-full bg-secondary text-primary text-[10px] font-semibold shrink-0">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {item.description}
                    </p>
                  </div>
                  <ChevronRight size={16} className="text-muted-foreground/70 shrink-0" />
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
