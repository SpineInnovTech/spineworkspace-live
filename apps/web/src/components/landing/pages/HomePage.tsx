/**
 * HomePage - Landing page using swapped UI components
 */

import { Hero } from "../Hero";
import { Problem } from "../Problem";
import { Pillars } from "../Pillars";
import { Audience } from "../Audience";
import { Comparison } from "../Comparison";
import { Integrations } from "../Integrations";
import { Differentiators } from "../Differentiators";
import { Pricing } from "../Pricing";

export function HomePage() {
  return (
    <>
      <Hero />
      <Problem />
      <Pillars />
      <Audience />
      <Comparison />
      <Integrations />
      <Differentiators />
      <Pricing />
    </>
  );
}
