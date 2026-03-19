/**
 * HomePage v2 — Updated Landing Page
 * Based on the updated architecture and Framer theme system
 * 
 * Sections:
 * 1. HeroSection — "AI Thinks in Context — and Waits for Approval"
 * 2. SpineSection — The unified intelligence layer
 * 3. ArchitectureSection — L1 Workspace + L2 Cognitive layers
 * 4. TrustSection — Human-in-the-loop governance
 * 5. ProofSection — Real results ($8M account story)
 * 6. CTASection — Final call to action
 */

import { HeroSection } from "./HeroSection";
import { SpineSection } from "./SpineSection";
import { ArchitectureSection } from "./ArchitectureSection";
import { TrustSection } from "./TrustSection";
import { ProofSection } from "./ProofSection";
import { CTASection } from "./CTASection";

export function HomePageV2() {
  return (
    <>
      <HeroSection />
      <SpineSection />
      <ArchitectureSection />
      <TrustSection />
      <ProofSection />
      <CTASection />
    </>
  );
}

export default HomePageV2;
