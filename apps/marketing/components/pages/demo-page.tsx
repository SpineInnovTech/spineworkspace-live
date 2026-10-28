import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import {
  FeatureBento,
  SolutionLinks,
  MarketingClose,
} from "@/components/marketing/visual-sections";

export function DemoPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="Product tour"
        headline="One workspace. Every team's work."
        subhead="Explore your work, connected context and next steps in SpineWorkspace."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "Find your solution", href: "/solutions" }}
        art={<HomeHeroPreview />}
      />
      <FeatureBento />
      <SolutionLinks />
      <MarketingClose />
    </ProductFrame>
  );
}
