import type { Metadata } from "next";
import { CmsPageView } from "@/components/dovan/cms-page-view";
import { initialPages } from "@/lib/dovan/cms";
import { pageMetadata } from "@/lib/dovan/meta";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const found = initialPages.find((p) => p.slug === slug);
  return pageMetadata(
    found ? found.title : "Page",
    found ? found.excerpt : "Dovan storefront page.",
  );
}

export default async function DynamicCmsPage({ params }: Props) {
  const { slug } = await params;
  return <CmsPageView slug={slug} />;
}
