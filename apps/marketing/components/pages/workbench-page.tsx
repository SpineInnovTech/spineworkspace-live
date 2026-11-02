import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /platform/workbench — SpineWorkspace Product Website Content Master
 * (Refined, 22 Oct 2026), section 05. Copy verbatim. One H1 per page (26.H).
 */
const hero = ROUTE_HERO["/platform/workbench"];

const SECTIONS = [
  {
    id: "wb-views",
    title: "Views shaped by responsibility",
    body: [
      "An account owner, a technical lead and an approver can work from consistent context through views matched to their responsibilities and permissions.",
    ],
  },
  {
    id: "wb-canvas",
    title: "Canvas for the work behind the decision",
    body: [
      "Use Canvas to bring notes, connected information, evidence and proposals into a working page. Keep the reasoning with the account or commitment it supports.",
    ],
  },
  {
    id: "wb-review",
    title: "Review without losing the story",
    body: [
      "Inspect proposals alongside their evidence. See which decisions are pending and which outcomes still need attention.",
    ],
  },
  {
    id: "wb-twin",
    title: "Work with your Twin in context",
    body: [
      "Ask the Twin about the work you are reviewing. Refine an interpretation or prepare a next step while keeping the supporting business context available.",
    ],
  },
] as const;

export function WorkbenchPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} art={<HomeHeroPreview />} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="wb-points">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="wb-points" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Where the work happens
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
              </MagicCard>
            ))}
          </div>
          <p className="ws-home-note mt-8 border-l-2 border-[var(--iw-primary)] pl-4 text-sm font-medium text-[var(--iw-text-muted)]">
            A view determines what is relevant to you. Authorization determines what you can see and do.
          </p>
        </div>
      </section>

      <PageFinalCta
        titleId="wb-final"
        title="Prepare the next step with your Twin."
        actions={[
          { href: "/platform/twin", label: "Meet your Twin" },
          { href: "/demo", label: "Take a product tour", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
