import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { CONNECT_RESOURCE_PAGES } from "@/lib/page-content-2";

const page = CONNECT_RESOURCE_PAGES.marketplace;

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function MarketplacePage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
