import { ProductFrame } from "@/components/product-frame";
import { PageHero } from "@/components/page-hero";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import {
  FeatureBento,
  MarketingClose,
  SolutionLinks,
} from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";

export function ProductOverviewPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="The product"
        headline="The full story. The next step."
        subhead="Bring your evidence, decisions and AI preparation into one shared workspace."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "Explore features", href: "/features" }}
        art={<HomeHeroPreview />}
      />
      <FeatureBento />
      <SolutionLinks />
      <MarketingClose title="See your next decision in context." />
      <ClaimNote />
    </ProductFrame>
  );
}
