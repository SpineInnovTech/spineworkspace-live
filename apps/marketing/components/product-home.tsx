import {
  ClaimNote,
  Difference,
  HowItSolves,
  HowToUse,
  PainHero,
  SolutionGrid,
  WhyPay,
  WhyUse,
} from "@/components/product-sections";

export function ProductHome() {
  return (
    <>
      <PainHero secondaryHref="#how-it-works" />
      <HowItSolves />
      <HowToUse id="how-it-works" />
      <section className="ws-story-section" aria-labelledby="lens-heading">
        <h2 id="lens-heading">Sign in through the lens you work in</h2>
        <SolutionGrid />
      </section>
      <WhyUse />
      <Difference />
      <WhyPay />
      <p className="ws-close">Stop rebuilding context every morning.</p>
      <ClaimNote />
    </>
  );
}
