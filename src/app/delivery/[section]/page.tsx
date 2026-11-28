import type { Metadata } from "next";
import { DeliveryDashboardView } from "@/components/dovan/role-views";
import { titleOf } from "@/lib/dovan/management";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return pageMetadata(
    `Delivery · ${titleOf(section)}`,
    "Manage Dovan assigned orders, active deliveries, shifts, and earnings.",
  );
}

export default async function DeliverySectionPage({ params }: Props) {
  const { section } = await params;
  return <DeliveryDashboardView section={section} />;
}
