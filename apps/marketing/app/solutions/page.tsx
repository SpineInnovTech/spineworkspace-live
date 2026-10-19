import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { FeatureGlyph } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";
import { SOLUTION_DOCS, SOLUTION_OVERVIEW } from "@/lib/solutions-and-resources";
import { lensOrigin, WORKSPACE_LENS_DOORS } from "@/lib/workspace-lenses";

export const metadata: Metadata = {
  title: SOLUTION_OVERVIEW.seoTitle,
  description: SOLUTION_OVERVIEW.metaDescription,
};

const FEATURED = ["account-success", "business-operations", "revenue", "founders", "teams"] as const;
const TEAM_SOLUTIONS = [
  "finance",
  "procurement",
  "marketing",
  "product-engineering",
  "service-support",
  "it-administration",
  "personal-workspace",
  "technical-account-success",
  "knowledge-records",
  "people-legal",
] as const;

export default function SolutionsPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="solutions-title"
        eyebrow="Solutions"
        title={SOLUTION_OVERVIEW.title}
        lead={SOLUTION_OVERVIEW.lead}
        visualSlug="solutions"
        primary={{ label: "Start your workspace", href: SITE_LINKS.signup }}
        secondary={{ label: "See use cases", href: "/use-cases" }}
      />

      <section className="ws-content-section" aria-labelledby="outcomes-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="outcomes-title">Start with the outcome.</h2>
          </header>
          <div className="ws-solution-featured-grid">
            {FEATURED.map((slug, index) => {
              const solution = SOLUTION_DOCS[slug];
              if (!solution) return null;
              return (
                <a className={`ws-solution-featured ws-solution-featured-${index + 1}`} href={`/solutions/${slug}`} key={slug}>
                  <div className="ws-card-topline">
                    <FeatureGlyph label={solution.name} />
                    <span>Connected work</span>
                  </div>
                  <h3>{solution.name}</h3>
                  <p>{solution.metaDescription}</p>
                  <span className="ws-card-link">Explore <ArrowRight size={15} /></span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ws-content-section ws-content-section-soft" aria-labelledby="teams-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>02</span>
            <h2 id="teams-title">Go deeper by team.</h2>
          </header>
          <nav className="ws-solution-link-grid" aria-label="Team solutions">
            {TEAM_SOLUTIONS.map((slug) => {
              const solution = SOLUTION_DOCS[slug];
              if (!solution) return null;
              return (
                <a href={`/solutions/${slug}`} key={slug}>
                  <FeatureGlyph label={solution.name} />
                  <span>{solution.name}</span>
                  <ArrowRight size={15} />
                </a>
              );
            })}
          </nav>
        </div>
      </section>

      <section className="ws-home-section ws-lens-strip" aria-labelledby="lens-title">
        <div className="ws-section-intro ws-section-intro-row">
          <div>
            <p className="ws-eyebrow">Work lenses</p>
            <h2 id="lens-title">Enter through your responsibility.</h2>
          </div>
          <p>Same workspace. Same tenant. Each lens changes the starting view.</p>
        </div>
        <nav className="ws-lens-links" aria-label="Workspace lenses">
          {WORKSPACE_LENS_DOORS.map((lens) => (
            <a href={lensOrigin(lens.hostLabel)} key={lens.hostLabel}>
              {lens.title} <ArrowRight size={13} />
            </a>
          ))}
        </nav>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
