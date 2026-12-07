"use client";

import Link from "next/link";
import { ArrowLeft, ChevronRight, Lock, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROMO_OFFERS, useDemo } from "@/lib/dovan/store";

export function PersonalInfoSection() {
  const { profile, orders, favorites, location } = useDemo();

  const initials =
    profile.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";

  const username =
    profile.username ?? profile.name.toLowerCase().replace(/\s+/g, ".");

  return (
    <div className="max-w-2xl space-y-5 pb-8">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3 pb-3 border-b border-border">
        <Link
          href="/account/profile"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Account
        </Link>
        <Button asChild size="sm">
          <Link href="/account/edit-profile">
            <Pencil size={13} />
            Edit
          </Link>
        </Button>
      </div>

      {/* Profile Overview Card */}
      <div className="rounded-2xl border border-border bg-white p-4 sm:p-5">
        <div className="flex items-center gap-3.5">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="w-16 h-16 rounded-full object-cover border border-border shrink-0"
            />
          ) : (
            <span className="w-16 h-16 rounded-full bg-secondary text-primary grid place-items-center text-xl font-bold shrink-0">
              {initials}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold text-foreground truncate">{profile.name}</h2>
            <p className="text-xs text-muted-foreground truncate mt-0.5">@{username}</p>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-secondary text-primary text-[10.5px] font-semibold mt-2">
              Member since Nov 2026
            </span>
          </div>
        </div>

        {/* Account Statistics */}
        <div className="grid grid-cols-3 divide-x divide-border border-t border-border mt-4 pt-3.5 text-center">
          <Link
            href="/account/orders"
            className="px-2 py-1 rounded-lg hover:bg-muted/40 transition-colors"
          >
            <strong className="block text-base font-bold text-foreground">
              {orders.length}
            </strong>
            <span className="text-[11px] text-muted-foreground">Orders</span>
          </Link>
          <Link
            href="/account/favorites"
            className="px-2 py-1 rounded-lg hover:bg-muted/40 transition-colors"
          >
            <strong className="block text-base font-bold text-foreground">
              {favorites.length}
            </strong>
            <span className="text-[11px] text-muted-foreground">Wishlist</span>
          </Link>
          <Link
            href="/account/rewards"
            className="px-2 py-1 rounded-lg hover:bg-muted/40 transition-colors"
          >
            <strong className="block text-base font-bold text-foreground">
              {PROMO_OFFERS.length}
            </strong>
            <span className="text-[11px] text-muted-foreground">Vouchers</span>
          </Link>
        </div>
      </div>

      {/* Basic Details */}
      <div className="rounded-2xl border border-border bg-white p-4 sm:p-5">
        <h3 className="text-sm font-bold text-foreground mb-3">Basic details</h3>
        <dl className="divide-y divide-border border-t border-border text-sm">
          {[
            ["Full name", profile.name],
            ["Username", `@${username}`],
            ["Gender", profile.gender ?? "Prefer not to say"],
            ["Delivery city", location],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3">
              <dt className="text-foreground font-bold">{label}</dt>
              <dd className="font-medium text-muted-foreground text-right truncate">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Contact & Account Security */}
      <div className="rounded-2xl border border-border bg-white p-4 sm:p-5">
        <h3 className="text-sm font-bold text-foreground mb-3">
          Contact &amp; account security
        </h3>
        <dl className="divide-y divide-border border-t border-border text-sm">
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-foreground font-bold">Email address</dt>
            <dd className="font-medium text-muted-foreground text-right truncate">
              {profile.email}
            </dd>
          </div>
          <div className="flex justify-between gap-4 py-3">
            <dt className="text-foreground font-bold">Phone number</dt>
            <dd className="font-medium text-muted-foreground text-right">
              {profile.phone}
            </dd>
          </div>
          <div className="py-3">
            <Link
              href="/account/settings"
              className="flex items-center justify-between gap-3 group"
            >
              <span className="inline-flex items-center gap-2 font-bold text-foreground">
                <Lock size={14} className="text-primary" />
                Password &amp; security
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Manage
                <ChevronRight size={14} />
              </span>
            </Link>
          </div>
        </dl>
      </div>
    </div>
  );
}
