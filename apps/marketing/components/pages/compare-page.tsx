import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /compare — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 16. Copy verbatim. One H1 per page (section 26.H).
 * The "Ask what each layer contributes" table is rendered as an accessible
 * styled grid preserving role="table", role="row", role="columnheader", role="cell".
 */
const hero = ROUTE_HERO["/compare"];

const LAYERS = [
  {
    layer: "Systems of record",
    role: "Maintain authoritative records and source permissions.",
    question:
      "Can people and AI understand the related business context while the source retains authority?",
  },
  {
    layer: "Integration and automation",
    role: "Move information and coordinate supported operations.",
    question: "Does the operation stay connected to its business purpose, approval and outcome?",
  },
  {
    layer: "Dashboards and reporting",
    role: "Present measures, status and information.",
    question: "Can a reviewer move from understanding to a governed next step?",
  },
  {
    layer: "AI assistants and agents",
    role: "Investigate, generate or operate within available capabilities.",
    question:
      "Does preparation use authorized context, and does action stay within delegated authority?",
  },
  {
    layer: "Project and task tools",
    role: "Track ownership, activity and progress.",
    question: "Do the decisions and evidence behind the task survive the handoff?",
  },
] as const;

export function ComparePage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="cmp-layers">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="cmp-layers" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Ask what each layer contributes
            </h2>
          </div>
          <div
            className="ws-cmp-table overflow-hidden rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs"
            role="table"
            aria-labelledby="cmp-layers"
          >
            <div
              className="ws-cmp-row ws-cmp-head hidden sm:grid sm:grid-cols-[1.2fr_1.8fr_2fr] gap-4 border-b border-[var(--iw-border-accent)] bg-[var(--iw-ice)] px-6 py-4 text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]"
              role="row"
            >
              <span role="columnheader">Existing layer</span>
              <span role="columnheader">Its role</span>
              <span role="columnheader">The question SpineWorkspace adds</span>
            </div>
            {LAYERS.map((row, idx) => (
              <div
                className={`ws-cmp-row grid gap-3 p-6 sm:grid-cols-[1.2fr_1.8fr_2fr] sm:gap-4 sm:items-start border-b border-[var(--iw-ice)] last:border-b-0 ${
                  idx % 2 === 1 ? "bg-[var(--iw-ice)]" : "bg-white"
                }`}
                role="row"
                key={row.layer}
              >
                <div role="cell" className="text-sm font-bold text-[var(--iw-text-primary)]">
                  <strong>{row.layer}</strong>
                </div>
                <p role="cell" className="text-sm leading-relaxed text-[var(--iw-text-secondary)]">
                  {row.role}
                </p>
                <p role="cell" className="ws-cmp-ask text-sm font-medium leading-relaxed text-[var(--iw-primary)]">
                  {row.question}
                </p>
              </div>
            ))}
          </div>
          <p className="ws-home-note mt-8 border-l-2 border-[var(--iw-primary)] pl-4 text-sm font-medium text-[var(--iw-text-muted)]">
            Use these questions to assess your own tools; capabilities vary across products and
            deployments.
          </p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-16 sm:py-20" aria-labelledby="cmp-complete">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="cmp-complete" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Evaluate the complete work
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
            Start with a real decision and check context, review, authority and the outcome.
          </p>
        </div>
      </section>

      <PageFinalCta
        titleId="cmp-final"
        title="Bring your workflow."
        actions={[
          { href: "/contact?topic=workflow", label: "Bring your workflow" },
          { href: "/demo", label: "Take a product tour", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
