import {
  ArchitectureSection,
  ConversionSection,
  DifferentiationSection,
  FAQSection,
  HeroSection,
  HowItWorksSection,
  IndustryUseCasesSection,
  IntegrationsStrip,
  OneProblemManyNamesSection,
  OneSpineSection,
  ProblemSolutionSection,
  ProductDashboardPreviewSection,
  SecuritySection,
  SignalEngineSection,
  TestimonialSection,
  TraditionalVsSection,
  UniversalEngineSection,
} from "@/components/landing/sections";

export function HomePage() {
  return (
    <div className="bg-background text-foreground">
      <HeroSection />
      <IntegrationsStrip />
      <ProblemSolutionSection />
      <OneSpineSection />
      <ProductDashboardPreviewSection />
      <SignalEngineSection />
      <OneProblemManyNamesSection />
      <UniversalEngineSection />
      <HowItWorksSection />
      <TraditionalVsSection />
      <DifferentiationSection />
      <ArchitectureSection />
      <IndustryUseCasesSection />
      <SecuritySection />
      <TestimonialSection />
      <FAQSection />
      <ConversionSection />
    </div>
  );
}

export default HomePage;
