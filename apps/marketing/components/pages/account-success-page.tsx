import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /solutions/account-success — SpineWorkspace Product Website Content Master
 * (Refined, 22 Oct 2026), section 11. Copy verbatim. One H1 per page
 * (section 26.H). Carries the domain Workbench view (customer_success) built
 * from the Workbook catalog descriptors — abstract, labelled "Illustrative view".
 */
const hero = ROUTE_HERO["/solutions/account-success"];

const WORKFLOW = [
  {
    title: "Establish the account context",
    body: "Relate the permitted records and evidence around the account. Keep source references and gaps available for inspection.",
  },
  {
    title: "Prepare the review",
    body: "Ask your Twin to summarize changes, identify commitments requiring attention and prepare questions or follow-up options.",
  },
  {
    title: "Review the next step",
    body: "Check the evidence and proposed communication or action. Confirm the owner and any required approval.",
  },
  {
    title: "Carry the decision forward",
    body: "Keep the agreed step, its rationale and the observed result connected to the account so the next review can begin from that checkpoint.",
  },
] as const;

const ESTABLISH = [
  "Which account and source systems are in scope.",
  "What an account owner and reviewer are permitted to see.",
  "Which summaries or proposals would be useful.",
  "Which actions need approval and which source interfaces support them.",
  "What evidence would demonstrate a useful, completed workflow.",
] as const;

export function AccountSuccessPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="as-prepare">
        <div className="ws-section-intro">
          <h2 id="as-prepare">Prepare for the account decision</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            Customer goals, product experience, technical blockers and open promises all affect the
            next step.
          </p>
          <p>
            Bring the review back to the questions your team owns: what changed, what is at risk, what
            did we promise and who is following through?
          </p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="as-preview">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">ACCOUNT SUCCESS · ROLE-AWARE VIEW</p>
          <h2 id="as-preview">The account story in a governed Workbench view.</h2>
        </div>
        <div className="ws-solution-preview-wrap">
          <SolutionWorkbenchPreview domain="account-success" />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="as-workflow">
        <div className="ws-section-intro">
          <h2 id="as-workflow">A workflow to evaluate</h2>
        </div>
        <div className="ws-card-grid">
          {WORKFLOW.map((item) => (
            <article className="ws-content-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="as-establish">
        <div className="ws-section-intro">
          <h2 id="as-establish">What to establish in an evaluation</h2>
        </div>
        <ul className="ws-point-grid">
          {ESTABLISH.map((point) => (
            <li key={point}>
              <span className="ws-point-check">
                <Check size={15} />
              </span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <p className="ws-home-note">The account story continues with the responsibility.</p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="as-final">
        <div>
          <p className="ws-eyebrow">INITIAL WORKFLOW FOCUS · ACCOUNT SUCCESS</p>
          <h2 id="as-final">Start an Account Success evaluation.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/get-started?workflow=account-success">
            Start an Account Success evaluation <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/demo">
            Walk through an account example
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
