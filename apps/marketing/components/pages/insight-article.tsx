import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import type { RouteHero } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * Shared renderer for the three Insight articles (sections 22A–22C). Keeps the
 * articles consistent: category + byline, the hero intro, headed body sections
 * (no word walls) and the closing CTA. One H1 per page comes from PageHero.
 *
 * No invented publication dates or read times are shown; only the master's
 * category and byline (section 26.H).
 */
export type InsightSection = { heading: string; body: string[] };

export function InsightArticle({
  hero,
  category,
  byline,
  sections,
  closing,
  cta,
}: {
  hero: RouteHero;
  category: string;
  byline: string;
  sections: InsightSection[];
  closing: string;
  cta: { label: string; href: string };
}) {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section py-6 border-b border-[var(--iw-border)] bg-[var(--iw-ice)]" aria-label="Article details">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <p className="ws-card-topline text-[12px] font-bold uppercase tracking-wider text-[var(--iw-primary)]">
            {category} · {byline}
          </p>
        </div>
      </section>

      <section className="ws-home-section py-16 sm:py-20 border-b border-[var(--iw-border)] bg-white" aria-labelledby="insight-points">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-2xl">
            <h2 id="insight-points" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              The point of the piece
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2">
            {sections.map((section, index) => (
              <article className="ws-content-card group h-full" key={section.heading}>
                <MagicCard gradientColor="#006FE812" className="flex h-full flex-col justify-between rounded-2xl border border-[var(--iw-border)] bg-white p-6 sm:p-7 shadow-xs">
                  <div>
                    <h3 id={`insight-${index}`} className="text-lg font-bold text-[var(--iw-text-primary)] mb-3 leading-snug">
                      {section.heading}
                    </h3>
                    <p className="text-[14px] sm:text-[15px] leading-relaxed text-[var(--iw-text-secondary)]">
                      {lead(section.body[0] ?? "")}
                    </p>
                  </div>
                </MagicCard>
              </article>
            ))}
          </div>
        </div>
      </section>

      <PageFinalCta
        titleId="insight-final"
        title={lead(closing)}
        actions={[
          { href: cta.href, label: cta.label },
          { href: "/insights", label: "More perspectives", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
