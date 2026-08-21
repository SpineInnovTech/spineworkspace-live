/**
 * Spine Workspace product homepage.
 * This is the main landing page for spineworkspace.com
 */

import { productSeoConfig } from "../../../config/seo";
import { generateMetadata } from "../../../lib/metadata";
import { getSiteConfig } from "../../../config/sites";

// Import existing components that we'll adapt
import { HeroSection } from "../../../components/hero-section";
import { ProblemSection } from "../../../components/problem-section";
import { SolutionSection } from "../../../components/solution-section";
import { HowItWorksSection } from "../../../components/how-it-works-section";
import { ProductExamplesSection } from "../../../components/product-examples-section";
import { TrustSection } from "../../../components/trust-section";
import { PricingSection } from "../../../components/pricing-section";
import { FinalCta } from "../../../components/final-cta";

// Import shell components
import { MarketingHeader } from "../../../components/shell/marketing-header";
import { MarketingFooter } from "../../../components/shell/marketing-footer";

// Import positioning
import { MARKETING_POSITIONING } from "../../../lib/marketing-positioning";

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<any> }) {
  const hostname = "spineworkspace.com";
  const siteConfig = getSiteConfig(hostname);
  
  return generateMetadata(hostname, "/", {
    title: MARKETING_POSITIONING.heroHeadline,
    description: MARKETING_POSITIONING.heroSubheadline,
  });
}

export default function ProductHomepage() {
  return (
    <div className="min-h-screen bg-[#100f0d] text-[#f5efe6]">
      <MarketingHeader siteKind="product" />
      
      <main>
        {/* Hero Section */}
        <HeroSection />

        {/* Problem Section */}
        <ProblemSection />

        {/* Solution Section */}
        <SolutionSection />

        {/* How It Works Section */}
        <HowItWorksSection />

        {/* Product Examples Section */}
        <ProductExamplesSection />

        {/* Trust Section */}
        <TrustSection />

        {/* Pricing Section */}
        <PricingSection />

        {/* Final CTA */}
        <FinalCta />
      </main>

      <MarketingFooter siteKind="product" />
    </div>
  );
}
