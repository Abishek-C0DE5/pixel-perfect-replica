import type { Metadata } from "next";
import { AccountView, accountPages } from "@/components/dovan/account-view";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ section: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  const label = accountPages.find((p) => p[0] === section)?.[1] ?? "My account";
  return pageMetadata(
    label,
    "Manage your Dovan demo profile, orders, favorites, rewards, and delivery preferences.",
  );
}

export default async function AccountSectionPage({ params }: Props) {
  const { section } = await params;
  return <AccountView section={section} />;
}
