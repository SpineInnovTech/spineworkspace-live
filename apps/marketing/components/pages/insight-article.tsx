import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import type { RouteHero } from "@/lib/route-content";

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

      {sections.map((section, index) => (
        <section
          className={`ws-home-section ${index % 2 === 0 ? "ws-home-section-soft" : ""}`}
          aria-labelledby={`insight-${index}`}
          key={section.heading}
        >
          <div className="ws-section-intro">
            <h2 id={`insight-${index}`}>{section.heading}</h2>
          </div>
          <div className="ws-prose-stack">
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      <section className="ws-home-section" aria-label="Closing note">
        <p className="ws-prose">{closing}</p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="insight-final">
        <div>
          <p className="ws-eyebrow">{category.toUpperCase()}</p>
          <h2 id="insight-final">Continue with the workflow this perspective describes.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href={cta.href}>
            {cta.label} <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/insights">
            More perspectives
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
