import { ArrowRight } from "lucide-react";

import { PageHeroVisual } from "@/components/marketing-visuals";

type HeroLink = { label: string; href: string };

type MarketingPageHeroProps = {
  id: string;
  eyebrow: string;
  title: string;
  lead?: string;
  visualSlug: string;
  primary?: HeroLink;
  secondary?: HeroLink;
};

export function MarketingPageHero({
  id,
  eyebrow,
  title,
  lead,
  visualSlug,
  primary,
  secondary,
}: MarketingPageHeroProps) {
  return (
    <section className="ws-page-hero" aria-labelledby={id}>
      <div className="ws-page-hero-copy">
        <p className="ws-eyebrow">{eyebrow}</p>
        <h1 id={id} className="ws-page-title">{title}</h1>
        {lead ? <p className="ws-page-lead">{lead}</p> : null}
        {primary || secondary ? (
          <div className="ws-cta-row">
            {primary ? (
              <a className="ws-btn ws-btn-primary" href={primary.href}>
                {primary.label} <ArrowRight size={16} />
              </a>
            ) : null}
            {secondary ? (
              <a className="ws-btn ws-btn-secondary" href={secondary.href}>
                {secondary.label}
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
      <PageHeroVisual slug={visualSlug} />
    </section>
  );
}
