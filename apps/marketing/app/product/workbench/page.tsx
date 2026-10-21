import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { WorkbenchViewExplorer } from "@/components/workbench/workbench-view-explorer";
import { PRODUCT_PAGES } from "@/lib/page-content";

const page = PRODUCT_PAGES.workbench;

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function WorkbenchPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} preview={<WorkbenchViewExplorer />} />
    </ProductFrame>
  );
}
