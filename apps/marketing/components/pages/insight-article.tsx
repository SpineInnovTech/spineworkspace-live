import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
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

      <section className="ws-home-section" aria-label="Article details">
        <p className="ws-card-topline">
          {category} · {byline}
        </p>
      </section>

      <section className="ws-home-section" aria-labelledby="insight-points">
        <div className="ws-section-intro">
          <h2 id="insight-points">The point of the piece</h2>
        </div>
        <div className="ws-card-grid">
          {sections.map((section, index) => (
            <article className="ws-content-card" key={section.heading}>
              <h3 id={`insight-${index}`}>{section.heading}</h3>
              <p>{lead(section.body[0] ?? "")}</p>
            </article>
          ))}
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
