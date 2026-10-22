import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /connections — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 09, including the read / do / authorize scope table.
 * Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/connections"];

const SCOPE = [
  {
    question: "What can be read?",
    confirm: "The records, fields and evidence exposed through the authorized interface.",
  },
  {
    question: "What can be done?",
    confirm: "The supported operations and any difference between read and write access.",
  },
  {
    question: "Who can authorize it?",
    confirm: "The user, organization, source permissions and required approvals.",
  },
] as const;

export function ConnectionsPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="conn-decision">
        <div className="ws-section-intro">
          <h2 id="conn-decision">Start with the decision</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            An account review may need CRM history, support issues, contracts and conversations. A
            technical escalation may also need engineering updates or integration evidence.
          </p>
          <p>Identify the work and the context it needs before choosing the access path.</p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="conn-authorized">
        <div className="ws-section-intro">
          <h2 id="conn-authorized">Use existing authorized connections</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            Where a host exposes an existing connection through a supported interface, SpineWorkspace
            can use that authorized surface. The host or provider retains the connection and
            credentials it controls.
          </p>
          <p>
            Other paths depend on the deployment and supported source interfaces. Additional consent
            or source-specific setup may be required. One sign-in to SpineWorkspace does not waive
            external permissions.
          </p>
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="conn-scope">
        <div className="ws-section-intro">
          <h2 id="conn-scope">Establish the scope</h2>
        </div>
        <div className="ws-boundary-grid" role="list" aria-label="Questions to confirm about access scope">
          {SCOPE.map((row) => (
            <article className="ws-boundary-card" role="listitem" key={row.question}>
              <span>CONFIRM</span>
              <h3>{row.question}</h3>
              <p>{row.confirm}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="conn-review">
        <div className="ws-section-intro">
          <h2 id="conn-review">Review your environment with us</h2>
        </div>
        <p className="ws-prose">
          Share the business tools, AI hosts and development environments involved in your workflow.
          We can assess the supported access paths, capability scope and constraints.
        </p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="conn-final">
        <div>
          <p className="ws-eyebrow">YOUR EXISTING ENVIRONMENT</p>
          <h2 id="conn-final">Discuss your connections.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=connections">
            Discuss your connections <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/get-started">
            Get started
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
