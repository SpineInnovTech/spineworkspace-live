/**
 * IntegrateWise firm homepage.
 * This is the main landing page for integratewise.ai
 */

import { firmHero } from "../../content/firm/homepage";
import { firmProblem } from "../../content/firm/homepage";
import { firmSolution } from "../../content/firm/homepage";
import { firmHowItWorks } from "../../content/firm/homepage";
import { firmTrust } from "../../content/firm/homepage";
import { firmPlatform } from "../../content/firm/homepage";
import { firmSolutions } from "../../content/firm/homepage";
import { firmPricing } from "../../content/firm/homepage";
import { firmFinalCta } from "../../content/firm/homepage";

// Import shell components
import { MarketingHeader } from "../../components/shell/marketing-header";
import { MarketingFooter } from "../../components/shell/marketing-footer";

// Import section components
import { HeroSection } from "../../components/hero/firm-hero";
import { ProblemSection } from "../../components/sections/problem-section";
import { SolutionSection } from "../../components/sections/solution-section";
import { HowItWorksSection } from "../../components/sections/how-it-works-section";
import { TrustSection } from "../../components/sections/trust-section";
import { PlatformSection } from "../../components/sections/platform-section";
import { CategorySection } from "../../components/sections/category-section";
import { PricingSection } from "../../components/sections/pricing-section";
import { FinalCta } from "../../components/sections/final-cta";

// Import SEO
import { generateMetadata } from "../../lib/metadata";
import { getSiteConfig } from "../../config/sites";

export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Promise<any> }) {
  const hostname = "integratewise.ai";
  const siteConfig = getSiteConfig(hostname);
  
  return generateMetadata(hostname, "/", {
    title: firmHero.headline,
    description: firmHero.subheadline,
  });
}

export default function FirmHomepage() {
  return (
    <div className="min-h-screen bg-[#100f0d] text-[#f5efe6]">
      <MarketingHeader siteKind="firm" />
      
      <main>
        {/* Hero Section */}
        <HeroSection
          headline={firmHero.headline}
          subheadline={firmHero.subheadline}
          cta={firmHero.cta}
        />

        {/* Problem Section */}
        <ProblemSection
          headline={firmProblem.headline}
          subheadline={firmProblem.subheadline}
          problems={firmProblem.problems}
        />

        {/* Solution Section */}
        <SolutionSection
          headline={firmSolution.headline}
          subheadline={firmSolution.subheadline}
          features={firmSolution.features}
        />

        {/* How It Works Section */}
        <HowItWorksSection
          headline={firmHowItWorks.headline}
          subheadline={firmHowItWorks.subheadline}
          steps={firmHowItWorks.steps}
          cta={firmHowItWorks.cta}
        />

        {/* Trust Section */}
        <TrustSection
          headline={firmTrust.headline}
          subheadline={firmTrust.subheadline}
          trustPoints={firmTrust.trustPoints}
        />

        {/* Platform Section */}
        <PlatformSection
          headline={firmPlatform.headline}
          subheadline={firmPlatform.subheadline}
          features={firmPlatform.features}
          cta={firmPlatform.cta}
        />

        {/* Solutions Section */}
        <CategorySection
          headline={firmSolutions.headline}
          subheadline={firmSolutions.subheadline}
          categories={firmSolutions.categories}
          cta={firmSolutions.cta}
        />

        {/* Pricing Section */}
        <PricingSection
          headline={firmPricing.headline}
          subheadline={firmPricing.subheadline}
          tiers={firmPricing.tiers}
          faq={firmPricing.faq}
        />

        {/* Final CTA */}
        <FinalCta
          headline={firmFinalCta.headline}
          subheadline={firmFinalCta.subheadline}
          cta={firmFinalCta.cta}
        />
      </main>

      <MarketingFooter siteKind="firm" />
    </div>
  );
}
