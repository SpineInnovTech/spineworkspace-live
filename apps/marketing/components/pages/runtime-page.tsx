import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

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
          The requested operation needs a defined target, scope and basis for permission. Relevant
          identity, role, delegated authority and policy determine how it may proceed.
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

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="runtime-review">
        <div className="ws-section-intro">
          <h2 id="runtime-review">Make review meaningful</h2>
        </div>
        <p className="ws-prose">
          A reviewer needs to understand the intended operation, affected records, rationale and
          uncertainty. Approval applies to the reviewed scope; a changed target or material change to
          the operation needs a fresh authority evaluation.
        </p>
      </section>

      <section className="ws-home-section" aria-labelledby="runtime-execute">
        <div className="ws-section-intro">
          <h2 id="runtime-execute">Execute through the permitted capability</h2>
        </div>
        <p className="ws-prose">
          The source or host connection retains its own access controls. Execution also needs to
          satisfy SpineWorkspace&rsquo;s authority requirements at the point it is attempted.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="runtime-outcome">
        <div className="ws-section-intro">
          <h2 id="runtime-outcome">Separate request status from outcome</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            Requested, approved, attempted and verified describe different stages. A provider
            acknowledging a request may still leave work pending or unresolved.
          </p>
          <p>
            Runtime tracks the result that can be observed and reconciled. Failures, partial results
            and uncertainty remain part of the history.
          </p>
        </div>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="runtime-final">
        <div>
          <p className="ws-eyebrow">ACCESS, AUTHORITY AND EVIDENCE</p>
          <h2 id="runtime-final">Explore the security and governance approach.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/security">
            Explore security and governance <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/contact?topic=security">
            Discuss governance requirements
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
