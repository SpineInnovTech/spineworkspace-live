import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { CapabilityList, ClaimNote, HowItSolves, HowToUse } from "@/components/product-sections";
import { START_HREF, START_LABEL } from "@/lib/product-story";

export const metadata: Metadata = {
  title: "Product — SpineWorkspace",
  description:
    "The work stays the work. Sign in through the lens you work in, land in My Work, and let context grow as evidence arrives.",
};

export default function ProductPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="product-pain">
        <h1 id="product-pain" className="ws-pain">
          Your work is already in the tools. The context between them is gone by morning.
        </h1>
      </section>
      <HowItSolves />
      <HowToUse />
      <CapabilityList />
      <div className="ws-cta-row">
        <a className="ws-btn ws-btn-primary" href={START_HREF}>
          {START_LABEL}
        </a>
      </div>
      <ClaimNote />
    </ProductFrame>
  );
}
