import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /how-it-works — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 02. Copy verbatim. Hero, CTAs and metadata come from
 * ROUTE_HERO (task 1). One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/how-it-works"];

const STEPS = [
  {
    step: "01",
    title: "Establish the context",
    features: [
      {
        title: "Enter your workspace",
        body: [
          "Your identity, workspace membership and organizational policy establish your access. Onboarding identifies your responsibilities and working context; selecting a preferred role or view does not grant authority.",
          "The Workbench is your main working place.",
        ],
      },
      {
        title: "Bring the relevant story into view",
        body: [
          "Choose the account, issue or commitment. Fabric assembles the authorized records and evidence around it while your existing tools retain their records.",
          "Source references, conflicting information and missing evidence help you assess what is known. Access depends on supported interfaces and permissions; some sources require additional consent or reauthorization.",
        ],
      },
    ],
  },
  {
    step: "02",
    title: "Prepare with your Twin",
    features: [
      {
        title: "Ask a question about the work",
        body: [
          "What changed? Which commitment needs attention? What should happen next?",
          "Your Twin investigates the permitted context and prepares a summary, draft or proposal. You can inspect the evidence, challenge an interpretation and refine the next step.",
          "The proposal remains within the Twin's delegated scope.",
        ],
      },
    ],
  },
  {
    step: "03",
    title: "Review, decide and continue",
    features: [
      {
        title: "Review and authorize",
        body: [
          "Check the proposed action, affected records, rationale and uncertainty. Runtime evaluates whether it is allowed, requires a designated person's approval or is blocked.",
          "Human decisions and approvals follow organizational policy. Access to a tool alone cannot authorize an operation.",
        ],
      },
      {
        title: "Follow the result",
        body: [
          "Runtime governs execution through the permitted capability and reconciles the outcome where the source supports it. An accepted request remains distinct from verified completion; failures and unresolved results stay visible.",
        ],
      },
      {
        title: "Carry the history forward",
        body: [
          "Retain the evidence, decision, result and remaining work as the next checkpoint. The next person or session can continue from that context.",
          "Compatible external environments participate through Spine Network MCP and Continuity Bridge. Each environment enforces its own access controls, and SpineWorkspace evaluates its own context and execution authority.",
        ],
      },
    ],
  },
] as const;

export function HowItWorksPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      {STEPS.map((phase, index) => (
        <section
          className={`ws-home-section ${index % 2 === 1 ? "ws-home-section-soft" : ""}`}
          aria-labelledby={`hiw-${phase.step}`}
          key={phase.step}
        >
          <div className="ws-section-intro">
            <h2 id={`hiw-${phase.step}`}>{phase.title}</h2>
          </div>
          <div className="ws-card-grid">
            {phase.features.map((feature) => (
              <article className="ws-content-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{lead(feature.body[0])}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <PageFinalCta
        titleId="hiw-final"
        title="Continue across compatible environments."
        actions={[
          { href: "/platform/spine-network", label: "Explore Spine Network" },
          { href: "/get-started", label: "Get started", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
