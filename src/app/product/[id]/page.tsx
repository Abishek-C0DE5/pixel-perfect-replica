import type { Metadata } from "next";
import { ProductDetailView } from "@/components/dovan/product-detail-view";
import { initialProducts } from "@/lib/dovan/catalog";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = initialProducts.find((p) => p.id === id);
  return pageMetadata(
    product?.name ?? "Fresh product",
    product?.description ?? "Discover fresh groceries at Dovan.",
  );
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  return <ProductDetailView id={id} />;
}
