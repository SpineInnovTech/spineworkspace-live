import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { Button } from "@/components/ui/button";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

/**
 * /insights — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 22 (Insights). Copy verbatim. One H1 per page (26.H).
 *
 * No invented publication dates, authors or read times (section 26.H: set
 * actual article publication dates at publication). Each card carries only the
 * master's category and CTA.
 */
const hero = ROUTE_HERO["/insights"];
const corporate = SITE_LINKS.corporate;

const PERSPECTIVES = [
  {
    heading: "Prepare an account review from the story behind the status.",
    body: "A useful review needs the goals, commitments and changes behind the account summary. Start with the responsibility and the evidence needed for the next decision.",
    category: "Account Success",
    cta: "Read the perspective",
    href: "/insights/account-review",
  },
  {
    heading: "Keep a technical escalation connected to the customer outcome.",
    body: "Relate the incident, customer commitment and engineering dependency while keeping hypotheses and confirmed facts distinct.",
    category: "Technical Account Success",
    cta: "Read the perspective",
    href: "/insights/technical-escalation",
  },
  {
    heading: "A useful handoff preserves the decision, not just the task.",
    body: "Carry forward the work identity, evidence, ownership and unresolved questions within the receiving person's authority.",
    category: "Work continuity",
    cta: "Read the perspective",
    href: "/insights/continuity-handoff",
  },
] as const;

export function InsightsOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section py-16 sm:py-20 border-b border-[var(--iw-border)] bg-white" aria-labelledby="insights-featured">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-2xl">
            <h2 id="insights-featured" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Featured perspectives
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 md:grid-cols-3">
            {PERSPECTIVES.map((item) => (
              <article className="ws-content-card group h-full" key={item.href}>
                <MagicCard gradientColor="#006FE812" className="flex h-full flex-col justify-between rounded-2xl border border-[var(--iw-border)] bg-white p-6 sm:p-7 shadow-xs">
                  <div>
                    <p className="ws-card-topline text-[12px] font-bold uppercase tracking-wider text-[var(--iw-primary)] mb-3">
                      {item.category}
                    </p>
                    <h3 className="text-lg font-bold text-[var(--iw-text-primary)] mb-3 leading-snug">
                      {item.heading}
                    </h3>
                    <p className="text-[14px] sm:text-[15px] leading-relaxed text-[var(--iw-text-secondary)] mb-6">
                      {item.body}
                    </p>
                  </div>
                  <div>
                    <Link className="ws-story-link inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--iw-primary)] hover:text-[var(--iw-primary-hover)] group-hover:translate-x-0.5 transition-all" href={item.href}>
                      {item.cta} <ArrowRight size={15} />
                    </Link>
                  </div>
                </MagicCard>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft py-16 sm:py-20 bg-[var(--iw-ice)] border-b border-[var(--iw-border)]" aria-labelledby="insights-thinking">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-2xl">
            <h2 id="insights-thinking" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              The thinking behind the product
            </h2>
          </div>
          <p className="ws-prose max-w-2xl text-[15px] leading-relaxed text-[var(--iw-text-secondary)] mb-8">
            For deeper perspectives on the engineering philosophy and company purpose, visit Spine
            InnovTech.
          </p>
          <div className="ws-cta-row">
            <Button
              size="lg"
              variant="outline"
              className="h-11 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-[14px] font-semibold text-[var(--iw-text-primary)] shadow-2xs hover:border-[var(--iw-primary)] hover:bg-[#F3F8FE] transition-all"
              asChild
            >
              <a className="ws-btn ws-btn-secondary inline-flex items-center gap-2" href={`${corporate}/insights`}>
                Read corporate perspectives <ArrowRight size={16} />
              </a>
            </Button>
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
