import { ProductFrame } from "@/components/product-frame";
import { PageHero } from "@/components/page-hero";
import { FeatureBento, MarketingClose } from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";

export function FeaturesPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="Features"
        headline="Built for the next step."
        subhead="Shared context, a focused Workbench, and AI preparation you can review."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "See the product", href: "/product" }}
      />
      <FeatureBento />
      <MarketingClose title="Bring it together around your work." />
      <ClaimNote />
    </ProductFrame>
  );
}
