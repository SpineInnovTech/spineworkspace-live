import { ArrowRight, Check, Shield } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { CANONICAL_LAUNCH_SOLUTIONS } from "@/lib/launch-solutions";
import { domainDoorContent } from "@/lib/domain-door-content";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/pricing"];

const SCOPE = [
  {
    title: "The responsibility",
    body: "Choose the account review, commitment or technical decision you want to improve.",
  },
  {
    title: "The people",
    body: "Identify who prepares the work, who reviews it and who has authority to approve or execute a next step.",
  },
  {
    title: "The environment",
    body: "Establish which source systems, existing host connections and model capabilities are relevant and available.",
  },
  {
    title: "The evidence of value",
    body: "Agree what a useful evaluation would demonstrate: appropriate context, a reviewable proposal, a bounded action and an observable outcome.",
  },
] as const;

export function PricingPage() {
  const domains = Object.values(CANONICAL_LAUNCH_SOLUTIONS);

  return (
    <ProductFrame>
      <PageHero hero={hero} />

      {/* Domain-based pricing architecture explanation */}
      <section className="ws-home-section" aria-labelledby="domain-pricing-arch">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">DOMAIN-BASED ARCHITECTURE</p>
          <h2 id="domain-pricing-arch">Pricing Tailored to Each Domain Workspace</h2>
          <p className="ws-lead">
            SpineWorkspace pricing is domain-specific. Instead of charging generic platform licenses, each workspace is priced according to its authoritative systems of record, AI Twin actions, and team collaboration scope.
          </p>
        </div>

        {/* 13-Domain Pricing Selector Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "1.5rem",
            marginTop: "2rem",
          }}
        >
          {domains.map((domain) => {
            const content = domainDoorContent(domain.id);
            return (
              <div
                key={domain.id}
                style={{
                  border: "1px solid var(--ws-border, #e5e7eb)",
                  borderRadius: "0.75rem",
                  background: "var(--ws-bg-card, #ffffff)",
                  padding: "1.5rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "border-color 0.15s ease",
                }}
              >
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "0.5rem" }}>
                    <h3 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 600 }}>{domain.navLabel}</h3>
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--ws-accent, #2563eb)", background: "rgba(37,99,235,0.08)", padding: "0.15rem 0.5rem", borderRadius: "9999px" }}>
                      From $0 / mo
                    </span>
                  </div>
                  <p style={{ margin: "0 0 1rem", fontSize: "0.875rem", color: "var(--ws-text-muted, #4b5563)", lineHeight: 1.5 }}>
                    {content.hero.description}
                  </p>
                  <div style={{ fontSize: "0.8rem", color: "var(--ws-text-muted, #6b7280)", marginBottom: "1.5rem", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <Check size={14} style={{ color: "#16a34a" }} />
                      <span>Free, User Pro ($19/mo), Team ($249/mo)</span>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      <Check size={14} style={{ color: "#16a34a" }} />
                      <span>Domain-tailored systems of record</span>
                    </div>
                  </div>
                </div>

                <div>
                  <Link
                    href={`${domain.apexPath}#pricing`}
                    className="ws-btn ws-btn-secondary"
                    style={{ width: "100%", justifyContent: "center", fontSize: "0.875rem" }}
                  >
                    View {domain.navLabel} Pricing <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="pricing-scope">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">EVALUATION METHODOLOGY</p>
          <h2 id="pricing-scope">Define the first workflow</h2>
        </div>
        <div className="ws-card-grid ws-feature-grid-steps">
          {SCOPE.map((item) => (
            <article className="ws-content-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="pricing-terms">
        <div className="ws-section-intro">
          <h2 id="pricing-terms">Discuss commercial terms with the scope in view</h2>
        </div>
        <p className="ws-prose">
          Confirm the evaluation arrangement, included capabilities, responsibilities, third-party
          requirements and commercial terms before you proceed.
        </p>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/contact?topic=pricing">
            Contact us about pricing <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <PageFinalCta
        titleId="pricing-final"
        title="Start with one workflow and the people who own it."
        actions={[
          { href: "/contact?topic=pricing", label: "Request evaluation and pricing" },
          { href: "/solutions", label: "Explore the initial workflows", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
