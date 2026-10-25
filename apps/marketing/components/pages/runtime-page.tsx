import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /platform/runtime — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 07, including the Allowed / Approval required /
 * Blocked decision table. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform/runtime"];

const DECISIONS = [
  {
    decision: "Allowed",
    meaning: "The operation fits an applicable authorization and policy permits it to proceed.",
  },
  {
    decision: "Approval required",
    meaning: "A designated person must review and approve before execution.",
  },
  {
    decision: "Blocked",
    meaning: "The required authority or policy conditions are not satisfied.",
  },
] as const;

export function RuntimePage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="runtime-evaluate">
        <div className="ws-section-intro">
          <h2 id="runtime-evaluate">Evaluate the request</h2>
        </div>
        <p className="ws-prose">
          The requested operation needs a defined target, scope and basis for permission.
        </p>
        <div className="ws-boundary-grid" role="list" aria-label="How Runtime decides on a request">
          {DECISIONS.map((row) => (
            <article className="ws-boundary-card" role="listitem" key={row.decision}>
              <span>DECISION</span>
              <h3>{row.decision}</h3>
              <p>{row.meaning}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="runtime-after">
        <div className="ws-section-intro">
          <h2 id="runtime-after">After the decision</h2>
        </div>
        <div className="ws-card-grid">
          <article className="ws-content-card">
            <h3 id="runtime-review">Make review meaningful</h3>
            <p>{lead("A reviewer needs to understand the intended operation, affected records, rationale and uncertainty. Approval applies to the reviewed scope.")}</p>
          </article>
          <article className="ws-content-card">
            <h3 id="runtime-execute">Execute through the permitted capability</h3>
            <p>The source or host connection retains its own access controls.</p>
          </article>
          <article className="ws-content-card">
            <h3 id="runtime-outcome">Separate request status from outcome</h3>
            <p>Requested, approved, attempted and verified describe different stages.</p>
          </article>
        </div>
      </section>

      <PageFinalCta
        titleId="runtime-final"
        title="Explore the security and governance approach."
        actions={[
          { href: "/security", label: "Explore security and governance" },
          { href: "/contact?topic=security", label: "Discuss governance requirements", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
