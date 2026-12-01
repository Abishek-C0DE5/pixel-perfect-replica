import type { Metadata } from "next";
import { AccountView } from "@/components/dovan/account-view";
import { accountSectionLabels, pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const label = accountSectionLabels[section] ?? "My account";
  return pageMetadata(
    label,
    "Manage your Dovan demo profile, orders, favorites, rewards, and delivery preferences.",
  );
}

export default async function AccountSectionPage({ params }: Props) {
  const { section } = await params;
  return <AccountView section={section} />;
}
