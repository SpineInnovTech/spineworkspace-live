import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /compare — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 16. Copy verbatim. One H1 per page (section 26.H).
 * The "Ask what each layer contributes" table is rendered as a styled grid
 * (same approach task 2 used for the runtime/connections tables — no raw
 * HTML table primitive exists in the design system).
 */
const hero = ROUTE_HERO["/compare"];

const LAYERS = [
  {
    layer: "Systems of record",
    role: "Maintain authoritative records and source permissions.",
    question:
      "Can people and AI understand the related business context while the source retains authority?",
  },
  {
    layer: "Integration and automation",
    role: "Move information and coordinate supported operations.",
    question: "Does the operation stay connected to its business purpose, approval and outcome?",
  },
  {
    layer: "Dashboards and reporting",
    role: "Present measures, status and information.",
    question: "Can a reviewer move from understanding to a governed next step?",
  },
  {
    layer: "AI assistants and agents",
    role: "Investigate, generate or operate within available capabilities.",
    question:
      "Does preparation use authorized context, and does action stay within delegated authority?",
  },
  {
    layer: "Project and task tools",
    role: "Track ownership, activity and progress.",
    question: "Do the decisions and evidence behind the task survive the handoff?",
  },
] as const;

export function ComparePage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="cmp-layers">
        <div className="ws-section-intro">
          <h2 id="cmp-layers">Ask what each layer contributes</h2>
        </div>
        <div className="ws-cmp-table" role="table" aria-labelledby="cmp-layers">
          <div className="ws-cmp-row ws-cmp-head" role="row">
            <span role="columnheader">Existing layer</span>
            <span role="columnheader">Its role</span>
            <span role="columnheader">The question SpineWorkspace adds</span>
          </div>
          {LAYERS.map((row) => (
            <div className="ws-cmp-row" role="row" key={row.layer}>
              <div role="cell">
                <strong>{row.layer}</strong>
              </div>
              <p role="cell">{row.role}</p>
              <p className="ws-cmp-ask" role="cell">
                {row.question}
              </p>
            </div>
          ))}
        </div>
        <p className="ws-home-note">
          Use these questions to assess your own tools; capabilities vary across products and
          deployments.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="cmp-complete">
        <div className="ws-section-intro">
          <h2 id="cmp-complete">Evaluate the complete work</h2>
        </div>
        <p className="ws-prose">
          Start with a real decision and check context, review, authority and the outcome.
        </p>
      </section>

      <PageFinalCta
        titleId="cmp-final"
        title="Bring your workflow."
        actions={[
          { href: "/contact?topic=workflow", label: "Bring your workflow" },
          { href: "/demo", label: "Walk through an example", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
