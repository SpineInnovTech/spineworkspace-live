import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { PRODUCT_PAGES } from "@/lib/page-content";

const page = PRODUCT_PAGES.twin;

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function TwinPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
