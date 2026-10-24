import { MagicCard } from "@spineworkspace/design-system/components/magicui/magic-card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /solutions — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 10. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/solutions"];

const INITIAL = [
  {
    name: "Account Success",
    body: "Review customer goals, relationships and commitments with their evidence.",
    cta: { label: "Explore Account Success", href: "/solutions/account-success" },
  },
  {
    name: "Technical Account Success",
    body: "Relate technical issues and follow-through to the customer outcome.",
    cta: { label: "Explore Technical Account Success", href: "/solutions/technical-account-success" },
  },
] as const;

const EVALUATE = [
  {
    name: "Sales",
    body: "Explore account context for the next customer conversation.",
    cta: { label: "Discuss a Sales workflow", href: "/solutions/sales" },
  },
  {
    name: "Finance",
    body: "Explore the evidence and authority behind a financial decision.",
    cta: { label: "Discuss a Finance workflow", href: "/solutions/finance" },
  },
  {
    name: "Operations",
    body: "Explore handoffs with clear context, dependencies and ownership.",
    cta: { label: "Discuss an Operations workflow", href: "/solutions/operations" },
  },
] as const;

export function SolutionsOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="solutions-initial">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">INITIAL WORKFLOW FOCUS</p>
          <h2 id="solutions-initial">Begin with your customer.</h2>
        </div>
        <div className="ws-card-grid ws-solutions-initial-grid">
          {INITIAL.map((item) => (
            <MagicCard className="ws-solution-card" innerClassName="ws-solution-card-inner" key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.cta.href}>
                {item.cta.label} <ArrowRight size={15} />
              </Link>
            </MagicCard>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="solutions-evaluate">
        <div className="ws-section-intro">
          <h2 id="solutions-evaluate">Evaluate another responsibility</h2>
        </div>
        <p className="ws-prose">
          Evaluate a specific Sales, Finance or Operations workflow with us.
        </p>
        <div className="ws-card-grid ws-solutions-evaluate-grid">
          {EVALUATE.map((item) => (
            <MagicCard className="ws-solution-card" innerClassName="ws-solution-card-inner" key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.cta.href}>
                {item.cta.label} <ArrowRight size={15} />
              </Link>
            </MagicCard>
          ))}
        </div>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="solutions-final">
        <div>
          <p className="ws-eyebrow">ANOTHER TEAM OR RESPONSIBILITY?</p>
          <h2 id="solutions-final">Bring your team’s workflow.</h2>

        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=workflow">
            Bring your workflow <ArrowRight size={16} />
          </Link>
        </div>
      </section>

    </ProductFrame>
  );
}
