import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /solutions — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 10. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/solutions"];

const INITIAL = [
  {
    name: "Account Success",
    body: "Understand customer goals, relationships, support history and commitments together. Prepare account decisions with the evidence and history in view.",
    cta: { label: "Explore Account Success", href: "/solutions/account-success" },
  },
  {
    name: "Technical Account Success",
    body: "Connect incidents, integrations, dependencies and engineering follow-through to the customer outcomes they affect.",
    cta: { label: "Explore Technical Account Success", href: "/solutions/technical-account-success" },
  },
] as const;

const EVALUATE = [
  {
    name: "Sales",
    body: "Explore how stakeholder history, customer commitments and delivery context could inform the next account conversation.",
    cta: { label: "Discuss a Sales workflow", href: "/solutions/sales" },
  },
  {
    name: "Finance",
    body: "Explore how financial records, contractual context and business decisions could be reviewed together within appropriate authority.",
    cta: { label: "Discuss a Finance workflow", href: "/solutions/finance" },
  },
  {
    name: "Operations",
    body: "Explore how dependencies, ownership, handoffs and verified outcomes could remain connected across teams.",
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
          <h2 id="solutions-initial">Account Success and Technical Account Success.</h2>
        </div>
        <div className="ws-card-grid">
          {INITIAL.map((item) => (
            <article className="ws-content-card" key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.cta.href}>
                {item.cta.label} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="solutions-evaluate">
        <div className="ws-section-intro">
          <h2 id="solutions-evaluate">Evaluate another responsibility</h2>
        </div>
        <p className="ws-prose">
          Discuss a specific Sales, Finance or Operations workflow with us. We will assess its fit and
          supported scope; general availability is not implied.
        </p>
        <div className="ws-card-grid">
          {EVALUATE.map((item) => (
            <article className="ws-content-card" key={item.name}>
              <h3>{item.name}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.cta.href}>
                {item.cta.label} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="solutions-final">
        <div>
          <p className="ws-eyebrow">ANOTHER TEAM OR RESPONSIBILITY?</p>
          <h2 id="solutions-final">Tell us which decision your team owns.</h2>
          <p>We can assess the fit and supported scope for the context it needs.</p>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=workflow">
            Bring your workflow <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
