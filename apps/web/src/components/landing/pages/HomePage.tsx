import { MarketingHero } from "../MarketingHero";
import { TheSpineSection } from "../TheSpineSection";
import { SolutionReveal } from "../SolutionReveal";
import { HowItWorksSection } from "../HowItWorksSection";
import { NarrativeSection } from "../NarrativeSection";
import { ThreePlaneArchitecture } from "../ThreePlaneArchitecture";
import { IndustryBenefits } from "../IndustryBenefits";
import { ValueDeliveryCTA } from "../ValueDeliveryCTA";

export default function HomePage() {
  return (
    <>
      <MarketingHero />
      <TheSpineSection />
      <SolutionReveal />
      <HowItWorksSection />
      <NarrativeSection />
      <ThreePlaneArchitecture />
      <IndustryBenefits />
      <ValueDeliveryCTA />
    </>
  );
}
