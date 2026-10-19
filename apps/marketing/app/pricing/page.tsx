import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { ProductFrame } from "@/components/product-frame";
import { PricingCalculator } from "@/components/pricing-calculator";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";

export const metadata: Metadata = {
  title: "Pricing and Access | Spine Workspace",
  description:
    "Explore Spine Workspace usage-governed pricing: start free with 1 host and 2 sources, scale dynamically with connected tools and sync streams.",
  alternates: { canonical: "/pricing" },
};

export default function PricingPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="pricing-title"
        eyebrow="Pricing &amp; Access"
        title="Start free. Scale with your connected ecosystem."
        lead="Spine Workspace pricing aligns directly with your connected footprint. Start with our permanently free tier, then calculate your exact plan based on the tools and sync streams you connect."
        visualSlug="pricing"
        primary={{ label: "Start Free with One Access", href: SITE_LINKS.signup }}
        secondary={{ label: "Talk to architecture", href: "/contact" }}
      />

      <section className="ws-content-section" aria-labelledby="pricing-tiers-title">
        <div className="ws-content-section-inner">
          <PricingCalculator />
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
