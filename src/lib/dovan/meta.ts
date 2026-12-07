import type { Metadata } from "next";

export const accountSectionLabels: Record<string, string> = {
  profile: "My profile",
  "personal-info": "Personal Information",
  "edit-profile": "Edit profile",
  addresses: "Saved addresses",
  orders: "My orders",
  favorites: "Favorites",
  notifications: "Notifications",
  rewards: "Promotions & offers",
  referrals: "Refer a friend",
  support: "Help & support",
  settings: "Settings",
};

export function pageMetadata(title: string, description: string): Metadata {
  const fullTitle = `${title} | Dovan`;
  return {
    title: fullTitle,
    description,
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}
