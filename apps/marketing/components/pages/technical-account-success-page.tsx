import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /solutions/technical-account-success — SpineWorkspace Product Website Content
 * Master (Refined, 22 Oct 2026), section 12. Copy verbatim. One H1 per page
 * (section 26.H). Technical Account Success is not a Workbook catalog domain;
 * the domain Workbench view uses its own L1 view list (apps/web
 * l1/technical-account-success + domain-route-manifest) — abstract, labelled
 * "Illustrative view".
 */
const hero = ROUTE_HERO["/solutions/technical-account-success"];

const WORKFLOW = [
  {
    title: "Establish the affected context",
    body: "Identify the account, the technical issue and the customer goal or commitment it may affect.",
  },
  {
    title: "Investigate with the Twin",
    body: "Review the permitted evidence, technical history and unresolved questions. Prepare an investigation plan or proposed next step.",
  },
  {
    title: "Coordinate the decision",
    body: "Bring the relevant owners into review. Distinguish a technical hypothesis from a confirmed cause and an internal plan from an authorized customer commitment.",
  },
  {
    title: "Follow through with evidence",
    body: "Keep the technical work, account communication and observed outcome connected. Carry unresolved dependencies into the next checkpoint.",
  },
] as const;

export function TechnicalAccountSuccessPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="tas-boundaries">
        <div className="ws-section-intro">
          <h2 id="tas-boundaries">The work crosses several boundaries</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            The customer describes an impact. Support records an issue. Engineering investigates a
            dependency. The account team holds the commitment made in a previous conversation.
          </p>
          <p>
            Understanding the situation means relating those records without losing the evidence,
            uncertainty or ownership behind them.
          </p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="tas-preview">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">TECHNICAL ACCOUNT SUCCESS · ROLE-AWARE VIEW</p>
          <h2 id="tas-preview">Technical reality and the customer outcome, in one view.</h2>
        </div>
        <div className="ws-solution-preview-wrap">
          <SolutionWorkbenchPreview domain="technical-account-success" />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="tas-workflow">
        <div className="ws-section-intro">
          <h2 id="tas-workflow">A workflow to evaluate</h2>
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

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="tas-scope">
        <div className="ws-section-intro">
          <h2 id="tas-scope">Keep the scope explicit</h2>
        </div>
        <p className="ws-prose">
          Establish which incidents, engineering updates and customer records your environment
          exposes, and who can authorize the next step.
        </p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="tas-final">
        <div>
          <p className="ws-eyebrow">INITIAL WORKFLOW FOCUS · TECHNICAL ACCOUNT SUCCESS</p>
          <h2 id="tas-final">Start a Technical Account Success evaluation.</h2>
        </div>
        <div className="ws-cta-row">
          <Link
            className="ws-btn ws-btn-primary"
            href="/get-started?workflow=technical-account-success"
          >
            Start a Technical Account Success evaluation <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/insights/technical-escalation">
            Read an escalation example
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
