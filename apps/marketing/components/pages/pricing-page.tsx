import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /pricing — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 18 (Pricing and Evaluation). Copy verbatim.
 * One H1 per page (section 26.H).
 *
 * No price table, plans, billing metrics, trial terms or discounts: the master
 * invites a scope and commercial conversation only (section 26.D). The old
 * PricingCalculator component is intentionally not rendered.
 */
const hero = ROUTE_HERO["/pricing"];

const SCOPE = [
  {
    title: "The responsibility",
    body: "Choose the account review, commitment or technical decision you want to improve.",
  },
  {
    title: "The people",
    body: "Identify who prepares the work, who reviews it and who has authority to approve or execute a next step.",
  },
  {
    title: "The environment",
    body: "Establish which source systems, existing host connections and model capabilities are relevant and available.",
  },
  {
    title: "The evidence of value",
    body: "Agree what a useful evaluation would demonstrate: appropriate context, a reviewable proposal, a bounded action and an observable outcome.",
  },
] as const;

export function PricingPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="pricing-scope">
        <div className="ws-section-intro">
          <h2 id="pricing-scope">Define the first workflow</h2>
        </div>
        <div className="ws-card-grid ws-feature-grid-steps">
          {SCOPE.map((item) => (
            <article className="ws-content-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="pricing-terms">
        <div className="ws-section-intro">
          <h2 id="pricing-terms">Discuss commercial terms with the scope in view</h2>
        </div>
        <p className="ws-prose">
          Confirm the evaluation arrangement, included capabilities, responsibilities, third-party
          requirements and commercial terms before you proceed.
        </p>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=pricing">
            Contact us about pricing <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="pricing-final">
        <div>
          <p className="ws-eyebrow">SCOPE THE WORK FIRST</p>
          <h2 id="pricing-final">Start with one workflow and the people who own it.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=pricing">
            Request evaluation and pricing <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/solutions">
            Explore the initial workflows
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
