import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import {
  SolutionWorkbenchPreview,
  type SolutionDomain,
} from "@/components/solution-workbench-preview";
import { ROUTE_HERO, type RouteHero } from "@/lib/route-content";

/**
 * Shared body for the three "Explore a workflow" Solutions pages — Sales
 * (section 13), Finance (section 14), Operations (section 15) of the
 * SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026). Copy
 * verbatim. One H1 per page (section 26.H).
 *
 * The availability note stays visible as body copy (section 26.E: no
 * general-availability badges). Each page carries its domain Workbench view,
 * abstract and labelled "Illustrative view".
 */

export type EvaluationWorkflow = {
  hero: RouteHero;
  domain: Extract<SolutionDomain, "sales" | "finance" | "operations">;
  previewEyebrow: string;
  previewHeading: string;
  questionsHeading: string;
  questions: string;
  evaluationHeading: string;
  evaluation: readonly string[];
  availabilityNote: string;
  secondary: { label: string; href: string };
  idPrefix: string;
};

export const EVALUATION_WORKFLOWS: Record<
  "sales" | "finance" | "operations",
  EvaluationWorkflow
> = {
  sales: {
    hero: ROUTE_HERO["/solutions/sales"],
    domain: "sales",
    previewEyebrow: "SALES · ROLE-AWARE VIEW",
    previewHeading: "Account context for the next conversation.",
    questionsHeading: "Questions worth exploring",
    questions:
      "What has already been promised? Which stakeholders are involved? Which delivery or support issues may affect the conversation? What evidence supports the proposed follow-up?",
    evaluationHeading: "A focused evaluation",
    evaluation: [
      "Choose one account decision and identify the permitted CRM, communication and delivery context behind it. Assess whether a prepared summary or proposed follow-up helps the responsible person make that decision.",
      "Any change to a commercial record or external communication must remain within the applicable authorization and approval scope.",
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Contact us to assess the supported scope for your Sales use case.",
    secondary: { label: "Explore the initial workflows", href: "/solutions" },
    idPrefix: "sales",
  },
  finance: {
    hero: ROUTE_HERO["/solutions/finance"],
    domain: "finance",
    previewEyebrow: "FINANCE · ROLE-AWARE VIEW",
    previewHeading: "The business context behind a financial decision.",
    questionsHeading: "Questions worth exploring",
    questions:
      "Which agreement explains this request? What customer commitment is relevant? Which team owns the supporting evidence? Who can authorize the next step?",
    evaluationHeading: "A focused evaluation",
    evaluation: [
      "Start with a review that needs context across systems. Establish the records available, the evidence needed and the people responsible for deciding.",
      "Any proposed financial operation needs its own authorization and source-system support. Preparing a recommendation does not establish permission to issue a payment, refund or adjustment.",
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Finance workflows require a separate assessment of supported capabilities, controls and evidence.",
    secondary: { label: "Review the governance approach", href: "/security" },
    idPrefix: "finance",
  },
  operations: {
    hero: ROUTE_HERO["/solutions/operations"],
    domain: "operations",
    previewEyebrow: "OPERATIONS · ROLE-AWARE VIEW",
    previewHeading: "Ownership and context, kept through the handoff.",
    questionsHeading: "Questions worth exploring",
    questions:
      "What decision led to this task? Which dependency is unresolved? Who owns the next action? What would confirm that the work is complete?",
    evaluationHeading: "A focused evaluation",
    evaluation: [
      "Choose one recurring handoff and trace the context needed by the receiving team. Assess whether a shared checkpoint preserves enough evidence and ownership to continue the work.",
      "Keep the scope tied to the supported systems and permissions available in your environment.",
    ],
    availabilityNote:
      "Our initial workflow focus is Account Success and Technical Account Success. Contact us to assess the fit for a particular Operations workflow.",
    secondary: { label: "Understand continuity across environments", href: "/platform/spine-network" },
    idPrefix: "ops",
  },
};

export function EvaluationWorkflowPage({ workflow }: { workflow: EvaluationWorkflow }) {
  const p = workflow.idPrefix;
  return (
    <ProductFrame>
      <PageHero hero={workflow.hero} />

      <section className="ws-home-section" aria-labelledby={`${p}-questions`}>
        <div className="ws-section-intro">
          <h2 id={`${p}-questions`}>{workflow.questionsHeading}</h2>
        </div>
        <p className="ws-prose">{workflow.questions}</p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby={`${p}-preview`}>
        <div className="ws-section-intro">
          <p className="ws-eyebrow">{workflow.previewEyebrow}</p>
          <h2 id={`${p}-preview`}>{workflow.previewHeading}</h2>
        </div>
        <div className="ws-solution-preview-wrap">
          <SolutionWorkbenchPreview domain={workflow.domain} />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby={`${p}-evaluation`}>
        <div className="ws-section-intro">
          <h2 id={`${p}-evaluation`}>{workflow.evaluationHeading}</h2>
        </div>
        <div className="ws-prose-stack">
          {workflow.evaluation.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <p className="ws-availability-note">
          <strong>Availability note:</strong> {workflow.availabilityNote}
        </p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby={`${p}-final`}>
        <div>
          <p className="ws-eyebrow">{workflow.hero.eyebrow}</p>
          <h2 id={`${p}-final`}>{workflow.hero.primary?.label ?? "Discuss your workflow"}.</h2>
        </div>
        <div className="ws-cta-row">
          {workflow.hero.primary ? (
            <Link className="ws-btn ws-btn-primary" href={workflow.hero.primary.href}>
              {workflow.hero.primary.label} <ArrowRight size={16} />
            </Link>
          ) : null}
          <Link className="ws-btn ws-btn-secondary" href={workflow.secondary.href}>
            {workflow.secondary.label}
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
