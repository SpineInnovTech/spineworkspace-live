import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { PRODUCT_PAGES_2 } from "@/lib/page-content-2";

const page = PRODUCT_PAGES_2["one-access"];

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function OneAccessPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
