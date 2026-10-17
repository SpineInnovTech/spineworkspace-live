import type { Metadata } from "next";

import { ContentPage } from "@/components/content-page";
import { ProductFrame } from "@/components/product-frame";
import { CONNECT_RESOURCE_PAGES } from "@/lib/page-content-2";

const page = CONNECT_RESOURCE_PAGES["connect/integrations"];

export const metadata: Metadata = { title: page.seoTitle, description: page.metaDescription };

export default function ConnectIntegrationsPage() {
  return (
    <ProductFrame>
      <ContentPage page={page} />
    </ProductFrame>
  );
}
