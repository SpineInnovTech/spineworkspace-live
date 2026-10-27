import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { FeatureGlyph } from "@/components/marketing-visuals";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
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

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="platform-components">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="platform-components" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              The components that carry the work.
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {COMPONENTS.map((component) => (
              <MagicCard
                as="article"
                className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                key={component.name}
              >
                <FeatureGlyph label={component.name} />
                <p className="ws-card-label m-0 font-mono text-xs font-bold uppercase tracking-wider text-[#0055B8]">
                  {component.name}
                </p>
                <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{component.title}</h3>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{component.body}</p>
                {component.cta ? (
                  <Link
                    className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055B8] hover:text-[#0055B8]"
                    href={component.cta.href}
                  >
                    {component.cta.label} <ArrowRight size={15} />
                  </Link>
                ) : null}
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="platform-access">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="platform-access" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              Consistent context, appropriate access
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[#3A506B]">
            People and AI can share an understanding of the business while their views and capabilities
            remain limited by role and permission.
          </p>
          <div className="mt-6">
            <Link className="ws-story-link inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055B8] hover:text-[#0055B8]" href="/security">
              Read about security and governance <ArrowRight size={15} />
            </Link>
          </div>
        </div>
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
