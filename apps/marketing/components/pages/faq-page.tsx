import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /faq — SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026),
 * section 20 (Frequently Asked Questions). Copy verbatim. One H1 per page
 * (section 26.H); questions render as h2 inside accessible <details> items.
 */
const hero = ROUTE_HERO["/faq"];

const QA: { q: string; a: string[] }[] = [
  {
    q: "What is SpineWorkspace?",
    a: [
      "SpineWorkspace is the governed workspace where humans and AI share one view of the business, while your existing tools remain the systems of record.",
      "Fabric assembles the context. People work in role-aware surfaces. The Twin prepares, humans decide and approve, and Runtime governs execution. Context and decisions carry forward.",
    ],
  },
  {
    q: "Does it replace our CRM, support or finance system?",
    a: [
      "Your existing tools retain their authoritative records. SpineWorkspace relates their authorized context and routes permitted operations through supported capabilities.",
    ],
  },
  {
    q: "Does “one view” mean everyone sees the same data?",
    a: [
      "No. A shared business context can support different views according to role and permission. People and AI remain within their applicable access boundaries.",
    ],
  },
  {
    q: "Where do people do the work?",
    a: [
      "The Workbench is the main working place. It provides role-aware views and Canvas for investigation, preparation, review and follow-through.",
    ],
  },
  {
    q: "What does the Twin do?",
    a: [
      "The Twin investigates permitted context and prepares summaries, drafts and proposed next steps within its delegated authority. People retain the decision and approval responsibilities established by policy.",
    ],
  },
  {
    q: "Does every action require a manual approval?",
    a: [
      "Policy determines whether an operation fits an existing authorization, needs a designated person's approval or must be blocked. Consequential work follows the review conditions established for it.",
    ],
  },
  {
    q: "Does one sign-in give SpineWorkspace access to all our tools?",
    a: [
      "No. External hosts and source systems retain their permissions. Some access paths require additional consent, configuration or reauthorization.",
    ],
  },
  {
    q: "Can it use apps already connected to an AI host?",
    a: [
      "Where the host exposes them through a supported, authorized interface. A host connection does not expose every app, file, conversation or model automatically.",
    ],
  },
  {
    q: "Which hosts, models and tools are supported?",
    a: [
      "Compatibility depends on the current release, host interfaces and provider permissions. Share your environment with us to confirm the required scope. A chat subscription does not itself establish API or tool access.",
    ],
  },
  {
    q: "What is Spine Network?",
    a: [
      "Spine Network MCP provides a governed interface to business context and capabilities. Continuity Bridge carries permitted work checkpoints across compatible environments. Both host controls and SpineWorkspace authority remain in force.",
    ],
  },
  {
    q: "Is personal memory shared with the organization?",
    a: [
      "Personal context, AI working memory and shared organizational knowledge require distinct scopes. Promotion into shared knowledge needs authorization. Confirm the release's sharing and retention behavior during evaluation.",
    ],
  },
  {
    q: "What happens when information is missing or sources disagree?",
    a: [
      "Gaps and disagreements should remain visible with their source references. An AI interpretation alone cannot establish an accepted fact; further evidence or an authorized resolution may be needed.",
    ],
  },
  {
    q: "What counts as a completed action?",
    a: [
      "Verified completion requires appropriate evidence from the relevant system. Acknowledged requests, partial results and unresolved outcomes remain distinct.",
    ],
  },
  {
    q: "Which workflows should we start with?",
    a: [
      "Account Success and Technical Account Success are the initial focus. Choose one account review or technical commitment and establish its context, authority and expected outcome.",
    ],
  },
  {
    q: "Can another department evaluate SpineWorkspace?",
    a: [
      "Contact us about the specific workflow. Sales, Finance and Operations pages invite that discussion; supported scope must be assessed for the use case.",
    ],
  },
  {
    q: "How do we get started, and what does it cost?",
    a: [
      "Submit your workflow through Get started. We will discuss the supported scope, evaluation arrangement and commercial terms before you proceed.",
    ],
  },
];

export function FaqPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="faq-list">
        <div className="ws-section-intro">
          <h2 id="faq-list" className="ws-faq-group-title">
            Answers about how SpineWorkspace works
          </h2>
        </div>
        <div className="ws-faq">
          <div className="ws-faq-group">
            {QA.map((item, index) => (
              <details className="ws-faq-item" key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                {item.a.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="faq-final">
        <div>
          <p className="ws-eyebrow">FREQUENTLY ASKED QUESTIONS</p>
          <h2 id="faq-final">Start with one workflow and establish its context.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/get-started">
            Get started <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/contact">
            Ask another question
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
