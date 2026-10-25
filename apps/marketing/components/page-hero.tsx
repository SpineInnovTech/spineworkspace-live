import { MarketingCtaLink } from "@/components/marketing-cta";
import { PageHeroVisual } from "@/components/marketing-visuals";
import { lead } from "@/lib/scan-copy";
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
    <section className="ws-page-hero" aria-labelledby={headingId}>
      <div className="ws-page-hero-copy">
        <h1 id={headingId} className="ws-page-title">
          {hero.heading}
        </h1>
        {hero.intro[0] ? <p className="ws-page-lead">{lead(hero.intro[0])}</p> : null}
        {hero.primary || hero.secondary ? (
          <div className="ws-cta-row">
            {hero.primary ? (
              <MarketingCtaLink href={hero.primary.href}>{hero.primary.label}</MarketingCtaLink>
            ) : null}
            {hero.secondary ? (
              <MarketingCtaLink href={hero.secondary.href} variant="secondary" showArrow={false}>
                {hero.secondary.label}
              </MarketingCtaLink>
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
