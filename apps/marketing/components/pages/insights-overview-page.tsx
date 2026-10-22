import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

/**
 * /insights — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 22 (Insights). Copy verbatim. One H1 per page (26.H).
 *
 * No invented publication dates, authors or read times (section 26.H: set
 * actual article publication dates at publication). Each card carries only the
 * master's category and CTA.
 */
const hero = ROUTE_HERO["/insights"];
const corporate = SITE_LINKS.corporate;

const PERSPECTIVES = [
  {
    heading: "Prepare an account review from the story behind the status.",
    body: "A useful review needs the goals, commitments and changes behind the account summary. Start with the responsibility and the evidence needed for the next decision.",
    category: "Account Success",
    cta: "Read the perspective",
    href: "/insights/account-review",
  },
  {
    heading: "Keep a technical escalation connected to the customer outcome.",
    body: "Relate the incident, customer commitment and engineering dependency while keeping hypotheses and confirmed facts distinct.",
    category: "Technical Account Success",
    cta: "Read the perspective",
    href: "/insights/technical-escalation",
  },
  {
    heading: "A useful handoff preserves the decision, not just the task.",
    body: "Carry forward the work identity, evidence, ownership and unresolved questions within the receiving person's authority.",
    category: "Work continuity",
    cta: "Read the perspective",
    href: "/insights/continuity-handoff",
  },
] as const;

export function InsightsOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="insights-featured">
        <div className="ws-section-intro">
          <h2 id="insights-featured">Featured perspectives</h2>
        </div>
        <div className="ws-card-grid">
          {PERSPECTIVES.map((item) => (
            <article className="ws-content-card" key={item.href}>
              <p className="ws-card-topline">{item.category}</p>
              <h3>{item.heading}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.href}>
                {item.cta} <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="insights-thinking">
        <div className="ws-section-intro">
          <h2 id="insights-thinking">The thinking behind the product</h2>
        </div>
        <p className="ws-prose">
          For deeper perspectives on the engineering philosophy and company purpose, visit Spine
          InnovTech.
        </p>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-secondary" href={`${corporate}/insights`}>
            Read corporate perspectives <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
