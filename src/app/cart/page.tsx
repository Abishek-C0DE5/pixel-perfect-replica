import type { Metadata } from "next";
import { CartView } from "@/components/dovan/cart-view";
import { pageMetadata } from "@/lib/dovan/meta";

export const metadata: Metadata = pageMetadata(
  "Your shopping cart",
  "Review your Dovan basket, adjust quantities, and prepare for a fresh delivery.",
);

export default function CartPage() {
  return <CartView />;
}
