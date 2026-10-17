import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { PRODUCT_PAGES_2 } from "@/lib/page-content-2";

const page = PRODUCT_PAGES_2["context-and-memory"];

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function ContextAndMemoryPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
