import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHeroVisual } from "@/components/marketing-visuals";
import type { RouteHero } from "@/lib/route-content";

/**
 * Shared page hero, extracted from the task-1 MasterHeroPage so the full page
 * bodies (tasks 2–4) open with the identical hero (eyebrow, one H1, intro,
 * CTAs, illustrative visual). One H1 per page (section 26.H). Workbench
 * illustrations carry the "Illustrative view" label (section 26.F).
 */
export function PageHero({ hero }: { hero: RouteHero }) {
  const headingId = "page-title";
  return (
    <section className={`ws-page-hero ${hero.visualSlug ? "" : "ws-page-hero-centered"}`} aria-labelledby={headingId}>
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
  );
}
