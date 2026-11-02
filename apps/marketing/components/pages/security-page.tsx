import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /security — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 19 (Security & Governance), including "Reporting a
 * concern". Copy verbatim. One H1 per page (section 26.H).
 *
 * No specific security promises (hosting, residency, retention, model data
 * handling, certification, service levels) are asserted — those are established
 * through current documentation and agreements during evaluation.
 */
const hero = ROUTE_HERO["/security"];

const CONTROLS = [
  {
    title: "Context follows permitted access",
    body: "A shared business story does not mean every user sees the same information. Workspace membership, role, source permissions and policy must shape the context available to each person and AI counterpart.",
  },
  {
    title: "Delegation stays within authority",
    body: "A connection, discovered tool or model capability does not establish permission to act. Requested operations need to satisfy the applicable authority and approval conditions.",
  },
  {
    title: "Review keeps the evidence available",
    body: "The rationale, affected records, source references and important uncertainty help a reviewer assess the proposed next step.",
  },
  {
    title: "Personal and organizational scopes remain distinct",
    body: "Personal context, AI working memory and shared business knowledge need explicit boundaries. Movement into shared knowledge should depend on the appropriate authorization and promotion process.",
  },
  {
    title: "External environments retain their controls",
    body: "Host and source permissions remain relevant when SpineWorkspace participates in a connected environment. SpineWorkspace must also apply its own scope and authority checks.",
  },
  {
    title: "Outcomes stay open to review",
    body: "The decision, attempted operation and observed result should remain connected. An unresolved result must stay distinguishable from verified completion.",
  },
] as const;

export function SecurityPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="security-controls">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="security-controls" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Boundaries that shape the work
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {CONTROLS.map((control) => (
              <MagicCard
                as="article"
                className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                key={control.title}
              >
                <h3 className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">{control.title}</h3>
                <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">{control.body}</p>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-16 sm:py-20" aria-labelledby="security-evaluate">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="security-evaluate" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Evaluate the details that apply to you
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
            Contact us to review deployment scope, source and model access, supported controls and
            available evidence.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-4">
            <Link className="ws-btn ws-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--iw-primary)] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--iw-primary-hover)]" href="/contact?topic=security">
              Start a security evaluation <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="security-report">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="security-report" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Reporting a concern
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
            For a potential security issue, select <strong>Security report</strong> in the contact
            form and provide a high-level summary and a way to reach you. Keep credentials, customer
            records and exploit payloads out of the initial message so appropriate follow-up can be
            arranged.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-4">
            <Link className="ws-btn ws-btn-secondary inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-sm font-semibold text-[var(--iw-text-primary)] shadow-2xs transition hover:bg-[var(--iw-ice)]" href="/contact?topic=security-report">
              Report a concern <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="security-final"
        title="Review the boundaries that apply to your deployment."
        actions={[
          { href: "/contact?topic=security", label: "Discuss your security requirements" },
          { href: "/platform/runtime", label: "Explore Runtime", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
