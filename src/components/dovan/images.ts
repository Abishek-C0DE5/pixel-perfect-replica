import avocado from "@/assets/avocado.jpg";
import banana from "@/assets/banana.jpg";
import strawberry from "@/assets/strawberry.jpg";
import milk from "@/assets/milk.jpg";
import bread from "@/assets/bread.jpg";
import eggs from "@/assets/eggs.jpg";
import tomato from "@/assets/tomato.jpg";
import broccoli from "@/assets/broccoli.jpg";
import orange from "@/assets/orange.jpg";
import beverages from "@/assets/beverages.jpg";
import freshMarket from "@/assets/fresh-market.jpg";
import heroBasket from "@/assets/hero-basket.jpg";

type ImportedImage = string | { src: string };

export function assetSrc(image: ImportedImage): string {
  return typeof image === "string" ? image : image.src;
}

export const productImages: Record<string, string> = {
  avocado: assetSrc(avocado),
  banana: assetSrc(banana),
  strawberry: assetSrc(strawberry),
  milk: assetSrc(milk),
  bread: assetSrc(bread),
  eggs: assetSrc(eggs),
  tomato: assetSrc(tomato),
  broccoli: assetSrc(broccoli),
  orange: assetSrc(orange),
  beverages: assetSrc(beverages),
};

export const heroBannerImages: Record<string, string> = {
  "hero-basket": assetSrc(heroBasket),
  "fresh-market": assetSrc(freshMarket),
  ...productImages,
};

export function resolveBannerImage(image: string): string {
  return heroBannerImages[image] ?? (image || assetSrc(freshMarket));
}
