import { ArrowRight, ExternalLink } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import {
  CANONICAL_LAUNCH_SOLUTIONS,
  launchSolutionById,
  launchSolutionOrigin,
  type LaunchSolutionId,
} from "@/lib/launch-solutions";
import { domainDoorContent } from "@/lib/domain-door-content";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/solutions"];

function doorHref(id: LaunchSolutionId): string {
  const meta = launchSolutionById(id);
  return `${launchSolutionOrigin(meta)}/`;
}

export function SolutionsOverviewPage() {
  const allSolutions = Object.values(CANONICAL_LAUNCH_SOLUTIONS);

  const customerFocus = allSolutions.filter((s) =>
    ["account-success", "technical-account-success", "sales", "revops"].includes(s.id),
  );

  const deliveryAndEng = allSolutions.filter((s) =>
    ["support", "service", "productengineering", "content", "marketing"].includes(s.id),
  );

  const orgAndOps = allSolutions.filter((s) =>
    ["founderops", "finance", "humanresources", "legal"].includes(s.id),
  );

  return (
    <ProductFrame>
      <PageHero hero={hero} />

      {/* Group 1: Revenue & Customer Focus */}
      <section className="ws-home-section" aria-labelledby="solutions-customer">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">CUSTOMER COMMITMENTS & REVENUE VELOCITY</p>
          <h2 id="solutions-customer">Account Success, Sales, and Revenue Operations</h2>
          <p className="ws-lead">
            Understand customer goals, relationships, support history, and commitments together. Prepare account decisions with the full evidence graph in view.
          </p>
        </div>
        <div className="ws-card-grid">
          {customerFocus.map((item) => {
            const content = domainDoorContent(item.id);
            return (
              <article className="ws-content-card" key={item.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <h3 style={{ margin: 0 }}>{item.navLabel}</h3>
                  <span style={{ fontSize: "0.75rem", color: "var(--ws-accent, #2563eb)", fontWeight: 600 }}>
                    {item.hostLabel}.spineworkspace.com
                  </span>
                </div>
                <p>{content.hero.description}</p>
                <div style={{ display: "flex", gap: "1rem", marginTop: "auto", flexWrap: "wrap", alignItems: "center" }}>
                  <Link className="ws-story-link" href={doorHref(item.id)}>
                    Explore {item.navLabel} <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={`${item.apexPath}#pricing`}
                    style={{ fontSize: "0.85rem", color: "var(--ws-text-muted, #6b7280)", textDecoration: "underline" }}
                  >
                    Pricing
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Group 2: Delivery, Engineering & Growth */}
      <section className="ws-home-section ws-home-section-soft" aria-labelledby="solutions-delivery">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">DELIVERY, PRODUCT & CAMPAIGNS</p>
          <h2 id="solutions-delivery">Support, Services, Engineering & Marketing</h2>
          <p className="ws-lead">
            Connect technical reality, code changes, client deliverables, and marketing attribution directly to customer commitments and revenue impact.
          </p>
        </div>
        <div className="ws-card-grid">
          {deliveryAndEng.map((item) => {
            const content = domainDoorContent(item.id);
            return (
              <article className="ws-content-card" key={item.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <h3 style={{ margin: 0 }}>{item.navLabel}</h3>
                  <span style={{ fontSize: "0.75rem", color: "var(--ws-accent, #2563eb)", fontWeight: 600 }}>
                    {item.hostLabel}.spineworkspace.com
                  </span>
                </div>
                <p>{content.hero.description}</p>
                <div style={{ display: "flex", gap: "1rem", marginTop: "auto", flexWrap: "wrap", alignItems: "center" }}>
                  <Link className="ws-story-link" href={doorHref(item.id)}>
                    Explore {item.navLabel} <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={`${item.apexPath}#pricing`}
                    style={{ fontSize: "0.85rem", color: "var(--ws-text-muted, #6b7280)", textDecoration: "underline" }}
                  >
                    Pricing
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Group 3: Operations, Governance & Corporate Truth */}
      <section className="ws-home-section" aria-labelledby="solutions-operations">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">EXECUTIVE TRUTH & GOVERNANCE</p>
          <h2 id="solutions-operations">Founder Operations, Finance, HR & Legal</h2>
          <p className="ws-lead">
            Unify cross-department signals, contracts, cash flow, and talent management with immutable audit lineage and strict personal privacy boundaries.
          </p>
        </div>
        <div className="ws-card-grid">
          {orgAndOps.map((item) => {
            const content = domainDoorContent(item.id);
            return (
              <article className="ws-content-card" key={item.id}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <h3 style={{ margin: 0 }}>{item.navLabel}</h3>
                  <span style={{ fontSize: "0.75rem", color: "var(--ws-accent, #2563eb)", fontWeight: 600 }}>
                    {item.hostLabel}.spineworkspace.com
                  </span>
                </div>
                <p>{content.hero.description}</p>
                <div style={{ display: "flex", gap: "1rem", marginTop: "auto", flexWrap: "wrap", alignItems: "center" }}>
                  <Link className="ws-story-link" href={doorHref(item.id)}>
                    Explore {item.navLabel} <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={`${item.apexPath}#pricing`}
                    style={{ fontSize: "0.85rem", color: "var(--ws-text-muted, #6b7280)", textDecoration: "underline" }}
                  >
                    Pricing
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="solutions-pricing-summary">
        <div className="ws-section-intro">
          <h2 id="solutions-pricing-summary">Domain-based pricing & capacity</h2>
        </div>
        <p className="ws-prose">
          Every solution domain provides transparent pricing from Free to Organization tiers with capacity estimators for your specific systems of record. Explore our{" "}
          <Link className="ws-story-link" href="/pricing">domain pricing overview</Link> to calculate your team investment.
        </p>
      </section>

      <PageFinalCta
        titleId="solutions-final"
        title="Tell us which decision your team owns."
        lead="We can assess the fit and supported scope for the context it needs."
        actions={[{ href: "/contact?topic=workflow", label: "Bring your workflow" }]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
