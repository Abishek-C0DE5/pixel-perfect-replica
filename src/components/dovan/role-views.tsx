"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock3, Package, Plus, ShoppingBag, UsersRound, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardShell } from "./dashboard-shell";
import { RevenueChart, OrdersChart, CategoriesChart } from "./analytics";
import { ProductManagement, ProductForm } from "./product-management";
import { RecordManagement } from "./record-management";
import { HeroBannerManager, PagesManager } from "./cms-management";
import { useDemo } from "@/lib/dovan/store";
import { money } from "@/lib/dovan/catalog";
import { titleOf } from "@/lib/dovan/management";

export function AdminDashboardView({ section }: { section: string }) {
  const { products, orders } = useDemo();
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 354000);

  return (
    <DashboardShell role="admin" section={section}>
      <div className="dashboard-title">
        <div>
          <h1>{titleOf(section)}</h1>
          <p>Storefront catalog, operations, and community management.</p>
        </div>
        {section === "overview" && (
          <Button asChild size="sm">
            <Link href="/admin/products">
              <Plus />
              Manage catalog
            </Link>
          </Button>
        )}
      </div>

      {section === "overview" ? (
        <>
          <div className="stat-grid">
            {[
              ["Weekly revenue", money(totalRevenue), "+14.2%", Wallet],
              ["Active orders", String(orders.length + 40), "+8 today", ShoppingBag],
              ["Catalog products", String(products.length), "Approved & pending", Package],
              ["Active customers", "1,284", "+36 this week", UsersRound],
            ].map(([label, value, delta, Icon]) => {
              const I = Icon as typeof Wallet;
              return (
                <div className="stat-card" key={String(label)}>
                  <div className="stat-card-label">
                    <span>{String(label)}</span>
                    <I size={17} />
                  </div>
                  <strong>{String(value)}</strong>
                  <small>
                    <span>{String(delta)}</span> vs last period
                  </small>
                </div>
              );
            })}
          </div>
          <div className="chart-grid">
            <div className="chart-panel">
              <h3>Revenue overview</h3>
              <p>Daily demo storefront sales across Kathmandu Valley</p>
              <RevenueChart />
            </div>
            <div className="chart-panel">
              <h3>Sales by category</h3>
              <p>Share of weekly order volume</p>
              <CategoriesChart />
            </div>
          </div>
          <RecordManagement section="orders" />
        </>
      ) : section === "products" ? (
        <ProductManagement role="admin" section="products" />
      ) : section === "home-banners" ? (
        <HeroBannerManager />
      ) : section === "pages" ? (
        <PagesManager />
      ) : (
        <RecordManagement section={section} />
      )}
    </DashboardShell>
  );
}

export function SellerDashboardView({ section }: { section: string }) {
  const { products } = useDemo();
  const router = useRouter();
  const approvedCount = products.filter((p) => p.status === "Approved").length;
  const pendingCount = products.filter((p) => p.status === "Pending").length;
  const lowStockCount = products.filter((p) => p.stock < 25).length;
  const legacyProductSection =
    section === "pending-products"
      ? "pending"
      : section === "approved-products"
        ? "approved"
        : section === "rejected-products"
          ? "rejected"
          : null;

  useEffect(() => {
    if (legacyProductSection) {
      router.replace(`/seller/products?status=${legacyProductSection}`);
    }
  }, [legacyProductSection, router]);

  return (
    <DashboardShell role="seller" section={section}>
      <div className="dashboard-title">
        <div>
          <h1>{titleOf(legacyProductSection ? "products" : section)}</h1>
          <p>Himalayan Organics · Manage fresh listings, pricing, and inventory.</p>
        </div>
        {section !== "add-product" && (
          <Button asChild size="sm">
            <Link href="/seller/add-product">
              <Plus />
              Add product
            </Link>
          </Button>
        )}
      </div>

      {section === "overview" ? (
        <>
          <div className="stat-grid">
            {[
              ["Weekly payouts", "Rs. 84,600", "+11.5%", Wallet],
              ["Approved listings", String(approvedCount), "Live in storefront", CheckCircle2],
              ["Pending review", String(pendingCount), "Awaiting approval", Clock3],
              ["Low stock alerts", String(lowStockCount), "Under 25 units", Package],
            ].map(([label, value, note, Icon]) => {
              const I = Icon as typeof Wallet;
              return (
                <div className="stat-card" key={String(label)}>
                  <div className="stat-card-label">
                    <span>{String(label)}</span>
                    <I size={17} />
                  </div>
                  <strong>{String(value)}</strong>
                  <small>
                    <span>{String(note)}</span>
                  </small>
                </div>
              );
            })}
          </div>
          <div className="chart-grid">
            <div className="chart-panel">
              <h3>Store revenue</h3>
              <p>Weekly fulfillment earnings</p>
              <RevenueChart />
            </div>
            <div className="chart-panel">
              <h3>Daily orders</h3>
              <p>Completed customer baskets</p>
              <OrdersChart />
            </div>
          </div>
          <ProductManagement role="seller" section="products" />
        </>
      ) : section === "add-product" ? (
        <div className="data-panel max-w-3xl">
          <ProductForm done={() => router.push("/seller/products")} />
        </div>
      ) : (
        <ProductManagement role="seller" section={section} />
      )}
    </DashboardShell>
  );
}
