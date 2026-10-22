import { ArrowRight, Bot, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SolutionWorkbenchPreview } from "@/components/solution-workbench-preview";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /demo — SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026),
 * section 17 (Guided Example). Copy verbatim. One H1 per page (section 26.H).
 *
 * Reuses the Account Success domain Workbench view for the walkthrough, with
 * the Twin preparation and human review state legible (section 26.F). The
 * "Illustrative example · Fictional account scenario" label is shown visibly
 * beside the intro, before the workflow begins — not hidden in a tooltip,
 * footer, alt text or disclosure (section 26.F).
 */
const hero = ROUTE_HERO["/demo"];

const SCENES = [
  {
    step: "01",
    eyebrow: "THE SITUATION",
    heading: "An account review is approaching. A technical commitment is still open.",
    body: [
      "The account owner needs to understand whether a delayed integration milestone affects the customer's planned rollout.",
      "The relevant story is spread across an account plan, a support issue, a project update and meeting notes.",
    ],
  },
  {
    step: "02",
    eyebrow: "THE CONTEXT",
    heading: "Bring the permitted evidence into one review.",
    body: [
      "The account view relates the customer goal, the open commitment and the available technical updates. The source references remain visible.",
      "One important question is unresolved: the latest support update does not establish whether the milestone can still be met.",
    ],
  },
] as const;

const DECISION = [
  {
    step: "04",
    eyebrow: "THE DECISION",
    heading: "Review the proposal and its scope.",
    body: [
      "The account owner checks the evidence and proposed follow-up. If the requested operation is supported, Runtime evaluates whether it can proceed and whether approval is required.",
      "A change to the proposal's target or operation calls for an appropriate authority evaluation.",
    ],
  },
  {
    step: "05",
    eyebrow: "THE FOLLOW-THROUGH",
    heading: "Keep the requested action and its result distinct.",
    body: [
      "If the operation proceeds, the work records its status and the result that can be observed. A request accepted by a source system remains pending until the relevant completion evidence is available.",
      "The next account review can continue from the decision, the follow-up and any unresolved question.",
    ],
  },
] as const;

export function DemoPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      {/* Section 26.F — visible illustrative label, beside the intro, before the workflow. */}
      <section className="ws-home-section" aria-labelledby="demo-label-section">
        <div className="ws-section-intro">
          <span className="ws-demo-label">Illustrative example · Fictional account scenario</span>
          <h2 id="demo-label-section">
            A fictional account, start to finish
          </h2>
          <p className="ws-prose">
            Source and action availability must be confirmed for the environment being evaluated.
          </p>
        </div>
      </section>

      {SCENES.map((scene, index) => (
        <section
          className={`ws-home-section ${index % 2 === 1 ? "ws-home-section-soft" : ""}`}
          aria-labelledby={`demo-${scene.step}`}
          key={scene.step}
        >
          <div className="ws-section-intro">
            <p className="ws-eyebrow">
              {scene.step} — {scene.eyebrow}
            </p>
            <h2 id={`demo-${scene.step}`}>{scene.heading}</h2>
          </div>
          <div className="ws-prose-stack">
            {scene.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {scene.step === "02" ? (
            <div className="ws-solution-preview-wrap">
              <SolutionWorkbenchPreview domain="account-success" />
              <p className="ws-illustrative-label">Illustrative view</p>
            </div>
          ) : null}
        </section>
      ))}

      {/* Section 03 — the preparation (Twin proposal + review state legible). */}
      <section className="ws-home-section ws-home-section-soft" aria-labelledby="demo-03">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">03 — THE PREPARATION</p>
          <h2 id="demo-03">Ask the Twin: &ldquo;What needs attention before this review?&rdquo;</h2>
        </div>
        <div className="ws-twin-exchange">
          <div className="ws-twin-exchange-head">
            <span className="ws-twin-exchange-icon">
              <Bot size={16} />
            </span>
            <div>
              <strong>Spine Twin · Example response</strong>
              <small>Prepared from permitted account context</small>
            </div>
          </div>
          <p>
            The open integration milestone may affect the planned rollout. The available updates do
            not confirm a revised delivery date. I suggest asking the technical owner for a verified
            status before making a new customer commitment. I can prepare an internal follow-up for
            your review.
          </p>
          <div className="ws-preview-review">
            <ShieldCheck size={14} /> Human review · awaiting approval
          </div>
        </div>
        <p className="ws-home-note">
          The proposal keeps a possible impact separate from a confirmed delay and makes the missing
          evidence explicit.
        </p>
      </section>

      {DECISION.map((scene, index) => (
        <section
          className={`ws-home-section ${index % 2 === 0 ? "" : "ws-home-section-soft"}`}
          aria-labelledby={`demo-${scene.step}`}
          key={scene.step}
        >
          <div className="ws-section-intro">
            <p className="ws-eyebrow">
              {scene.step} — {scene.eyebrow}
            </p>
            <h2 id={`demo-${scene.step}`}>{scene.heading}</h2>
          </div>
          <div className="ws-prose-stack">
            {scene.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="demo-final">
        <div>
          <p className="ws-eyebrow">A GUIDED WORKFLOW</p>
          <h2 id="demo-final">The evidence, the decision and the outcome stay with the work.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=demo">
            Discuss a walkthrough of your environment <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/get-started">
            Evaluate your own workflow
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
