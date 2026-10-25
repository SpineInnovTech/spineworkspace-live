import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FeatureGlyph } from "@/components/marketing-visuals";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /platform — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 03. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform"];

const COMPONENTS = [
  {
    name: "Fabric",
    title: "Assemble the context.",
    body: "Relate authorized records, evidence, goals, decisions and outcomes. Preserve the sources and relationships behind the business story.",
    cta: { label: "Explore Fabric", href: "/platform/fabric" },
  },
  {
    name: "Workbench",
    title: "Give people a place to work.",
    body: "Bring the context into role-aware views and Canvas, where people investigate, manage commitments and review proposed next steps.",
    cta: { label: "Explore Workbench", href: "/platform/workbench" },
  },
  {
    name: "Twin",
    title: "Prepare the next step.",
    body: "Investigate permitted context and prepare summaries, drafts and proposals within the authority delegated for the work.",
    cta: { label: "Explore Twin", href: "/platform/twin" },
  },
  {
    name: "Human review",
    title: "Keep the decision with the responsible person.",
    body: "People inspect the evidence, decide what should happen and provide the approvals required by policy. That authority governs what the system may do next.",
    cta: null,
  },
  {
    name: "Runtime",
    title: "Govern execution and verify the result.",
    body: "Evaluate the requested operation, enforce its authority and track what happened. Reconcile observable results with the source system and preserve unresolved outcomes.",
    cta: { label: "Explore Runtime", href: "/platform/runtime" },
  },
  {
    name: "Spine Network",
    title: "Continue across compatible environments.",
    body: "Spine Network MCP provides a governed interface to context and capabilities. Continuity Bridge carries permitted work references, decisions and checkpoints between the Workbench and compatible environments.",
    cta: { label: "Explore Spine Network", href: "/platform/spine-network" },
  },
] as const;

export function PlatformOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="platform-components">
        <div className="ws-section-intro">
          <h2 id="platform-components">The components that carry the work.</h2>
        </div>
        <div className="ws-card-grid">
          {COMPONENTS.map((component) => (
            <article className="ws-content-card" key={component.name}>
              <FeatureGlyph label={component.name} />
              <p className="ws-card-label">{component.name}</p>
              <h3>{component.title}</h3>
              <p>{component.body}</p>
              {component.cta ? (
                <Link className="ws-story-link" href={component.cta.href}>
                  {component.cta.label} <ArrowRight size={15} />
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="platform-access">
        <div className="ws-section-intro">
          <h2 id="platform-access">Consistent context, appropriate access</h2>
        </div>
        <p className="ws-prose">
          People and AI can share an understanding of the business while their views and capabilities
          remain limited by role and permission.
        </p>
        <Link className="ws-story-link" href="/security">
          Read about security and governance <ArrowRight size={15} />
        </Link>
      </section>

      <PageFinalCta
        titleId="platform-final"
        title="Follow the context from understanding to the next step."
        actions={[
          { href: "/how-it-works", label: "See how it works" },
          { href: "/contact?topic=architecture", label: "Discuss your environment", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
