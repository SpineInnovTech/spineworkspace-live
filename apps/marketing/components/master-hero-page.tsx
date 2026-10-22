import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHeroVisual } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import type { RouteHero } from "@/lib/route-content";

/**
 * Thin page renderer used by the routes owned by tasks 2–4. It shows the
 * page's master hero (eyebrow, one H1, intro, CTAs) so navigation never 404s
 * while the deeper body is built. One H1 per page (section 26.H). Workbench
 * illustrations carry the "Illustrative view" label (section 26.F).
 */
export function MasterHeroPage({ hero }: { hero: RouteHero }) {
  const headingId = "page-title";
  return (
    <ProductFrame>
      <section className="ws-page-hero" aria-labelledby={headingId}>
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">{hero.eyebrow}</p>
          <h1 id={headingId} className="ws-page-title">
            {hero.heading}
          </h1>
          {hero.intro.map((paragraph) => (
            <p className="ws-page-lead" key={paragraph}>
              {paragraph}
            </p>
          ))}
          {hero.primary || hero.secondary ? (
            <div className="ws-cta-row">
              {hero.primary ? (
                <Link className="ws-btn ws-btn-primary" href={hero.primary.href}>
                  {hero.primary.label} <ArrowRight size={16} />
                </Link>
              ) : null}
              {hero.secondary ? (
                <Link className="ws-btn ws-btn-secondary" href={hero.secondary.href}>
                  {hero.secondary.label}
                </Link>
              ) : null}
            </div>
          ) : null}
        </div>
        {hero.visualSlug ? (
          <div className="ws-page-hero-visual">
            <PageHeroVisual slug={hero.visualSlug} />
            <p className="ws-illustrative-label">Illustrative view</p>
          </div>
        ) : null}
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
