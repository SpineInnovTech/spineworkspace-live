import { ContextVisual } from "@/components/marketing/context-visual";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /platform/fabric — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 04. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform/fabric"];

const SECTIONS = [
  {
    id: "fabric-relationships",
    title: "Bring the relationships into view",
    body: [
      "A customer goal can depend on a technical change. That change can be blocked by an incident. The incident can affect a commitment made in a different conversation.",
      "Those relationships connect the source records to the responsibility they affect.",
    ],
  },
  {
    id: "fabric-evidence",
    title: "Keep the evidence attached",
    body: [
      "Inspect the source behind a fact, how current it is and where information conflicts before using it to decide.",
      "An AI interpretation remains distinguishable from an accepted fact or authorized change.",
    ],
  },
  {
    id: "fabric-scope",
    title: "Keep personal and shared knowledge scoped",
    body: [
      "Personal preferences and notes, AI working context and organizational knowledge serve different purposes.",
      "Promotion into shared business knowledge requires authorization. Personal conversations remain within their scope until deliberately shared.",
    ],
  },
  {
    id: "fabric-continue",
    title: "Continue with what was decided",
    body: [
      "Accepted decisions and observed outcomes become part of the context needed for the next step. The work retains the evidence behind its history.",
    ],
  },
] as const;

export function FabricPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} work={<ContextVisual />} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="fabric-points">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="fabric-points" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              What Fabric keeps in view
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2">
            {SECTIONS.map((section) => (
              <MagicCard
                as="article"
                className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                key={section.id}
              >
                <h3 id={section.id} className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">{section.title}</h3>
                <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">{lead(section.body[0] ?? "")}</p>
                {section.body[1] ? (
                  <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-muted)]">{section.body[1]}</p>
                ) : null}
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="fabric-final"
        title="See where people work with this context."
        actions={[
          { href: "/platform/workbench", label: "Explore Workbench" },
          { href: "/get-started", label: "Get started", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
