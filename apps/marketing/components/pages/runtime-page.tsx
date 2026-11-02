import { ReviewVisual } from "@/components/marketing/context-visual";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /platform/runtime — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 07, including the Allowed / Approval required /
 * Blocked decision table. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform/runtime"];

const DECISIONS = [
  {
    decision: "Allowed",
    meaning: "The operation fits an applicable authorization and policy permits it to proceed.",
  },
  {
    decision: "Approval required",
    meaning: "A designated person must review and approve before execution.",
  },
  {
    decision: "Blocked",
    meaning: "The required authority or policy conditions are not satisfied.",
  },
] as const;

export function RuntimePage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} work={<ReviewVisual />} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="runtime-evaluate">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="runtime-evaluate" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Evaluate the request
            </h2>
            <p className="ws-prose mt-3 text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
              The requested operation needs a defined target, scope and basis for permission.
            </p>
          </div>
          <div className="ws-boundary-grid grid gap-6 sm:grid-cols-3" role="list" aria-label="How Runtime decides on a request">
            {DECISIONS.map((row) => (
              <MagicCard
                as="article"
                className="ws-boundary-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                role="listitem"
                key={row.decision}
              >
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--iw-primary)]">DECISION</span>
                <h3 className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">{row.decision}</h3>
                <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">{row.meaning}</p>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-16 sm:py-20" aria-labelledby="runtime-after">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="runtime-after" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              After the decision
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-3">
            <MagicCard as="article" className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
              <h3 id="runtime-review" className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">Make review meaningful</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">{lead("A reviewer needs to understand the intended operation, affected records, rationale and uncertainty. Approval applies to the reviewed scope.")}</p>
            </MagicCard>
            <MagicCard as="article" className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
              <h3 id="runtime-execute" className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">Execute through the permitted capability</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">The source or host connection retains its own access controls.</p>
            </MagicCard>
            <MagicCard as="article" className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
              <h3 id="runtime-outcome" className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">Separate request status from outcome</h3>
              <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">Requested, approved, attempted and verified describe different stages.</p>
            </MagicCard>
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="runtime-final"
        title="Explore the security and governance approach."
        actions={[
          { href: "/security", label: "Explore security and governance" },
          { href: "/contact?topic=security", label: "Discuss governance requirements", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
