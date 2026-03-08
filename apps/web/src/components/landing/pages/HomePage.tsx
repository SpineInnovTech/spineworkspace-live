import { MarketingHero } from "../MarketingHero";
import { SolutionReveal } from "../SolutionReveal";
import { TheSpineSection } from "../TheSpineSection";
import { NarrativeSection } from "../NarrativeSection";
import { ComparisonCards } from "../ComparisonCards";
import { IndustryBenefits } from "../IndustryBenefits";
import { ThreePlaneArchitecture } from "../ThreePlaneArchitecture";
import { ValueDeliveryCTA } from "../ValueDeliveryCTA";

export default function HomePage() {
  return (
    <>
      <MarketingHero />
      <TheSpineSection />
      <SolutionReveal />
      <NarrativeSection />
      
      <ComparisonCards
        withoutTitle="The Duct-Tape Era"
        withTitle="The Connected Era"
        withoutItems={[
          "Data sits isolated in 15+ different tools",
          "You manually cross-check numbers",
          "Status updates require calling your own team",
          "Dashboards show you last week's truth",
          "You adapt your business to the software",
        ]}
        withItems={[
          "One connected intelligence layer",
          "Auto-reconciled fields across tools",
          "Real-time visibility without asking anyone",
          "Live predictive alerts and next-best actions",
          "The software adapts to your role and business",
        ]}
      />

      <ThreePlaneArchitecture />
      <IndustryBenefits />
      <ValueDeliveryCTA />
    </>
  );
}
