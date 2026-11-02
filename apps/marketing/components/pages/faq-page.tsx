import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /faq — SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026),
 * section 20 (Frequently Asked Questions). Copy verbatim. One H1 per page
 * (section 26.H); questions render as accessible Accordion items.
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
      "Choose the domain where you work. All 13 domain solutions share the same workspace, with views and actions shaped by your permissions.",
    ],
  },
  {
    q: "Can different departments use SpineWorkspace?",
    a: [
      "Yes. Each solution has its own entry page and workbench views. Your organization and access stay consistent as you move between authorized domains.",
    ],
  },
  {
    q: "How do we get started, and what does it cost?",
    a: [
      "Choose your domain, create an account and connect your existing host. Visit Pricing for plans, or contact us about your organization’s requirements.",
    ],
  },
];

export function FaqPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="faq-list">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="faq-list" className="ws-faq-group-title text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Answers about how SpineWorkspace works
            </h2>
          </div>
          <div className="ws-faq mx-auto max-w-4xl">
            <Accordion type="single" collapsible defaultValue="item-0" className="w-full space-y-4">
              {QA.map((item, index) => (
                <AccordionItem
                  key={item.q}
                  value={`item-${index}`}
                  className="ws-faq-item rounded-2xl border border-[var(--iw-border-accent)] bg-white px-6 shadow-xs overflow-hidden"
                >
                  <AccordionTrigger className="text-left text-base sm:text-lg font-semibold text-[var(--iw-text-primary)] hover:no-underline hover:text-[var(--iw-primary)] py-5">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm sm:text-base leading-relaxed text-[var(--iw-text-secondary)] pb-6 space-y-3">
                    {item.a.map((paragraph, pIdx) => (
                      <p key={pIdx}>{paragraph}</p>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="faq-final"
        title="Start with one workflow and establish its context."
        actions={[
          { href: "/get-started", label: "Get started" },
          { href: "/contact", label: "Ask another question", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
