import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/dovan/role-views";
import { titleOf } from "@/lib/dovan/management";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return pageMetadata(
    `Admin · ${titleOf(section)}`,
    "Manage Dovan products, orders, categories, promotions, and operations.",
  );
}

export default async function AdminSectionPage({ params }: Props) {
  const { section } = await params;
  return <AdminDashboardView section={section} />;
}
