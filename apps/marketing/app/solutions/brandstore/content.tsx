"use client";

import { IndustrySolutionLayout } from "../_shared/IndustrySolutionLayout";

export function BrandstoreContent() {
  return (
    <IndustrySolutionLayout
      category="Brand Management"
      headline="Brand consistency across every touchpoint."
      subheadline="Monitor, manage, and enforce brand standards at scale — without manual review bottlenecks."
      ctaLabel="See the brand view →"
      problem={{
        intro:
          "Brand standards are enforced manually across dozens of touchpoints. By the time you audit, things have changed.",
        bullets: [
          "Manual brand audits across 50+ touchpoints take weeks",
          "Asset versions multiply — teams use outdated logos and messaging",
          "Compliance violations go live before anyone notices",
        ],
      }}
      capabilities={[
        {
          title: "Brand Monitoring",
          desc: "AI scans every customer touchpoint for brand consistency. Logo usage, messaging, tone, and visual standards.",
        },
        {
          title: "Asset Management",
          desc: "Centralized brand asset library with usage tracking. Know who's using what, where, and if it's current.",
        },
        {
          title: "Compliance Enforcement",
          desc: "Automated brand compliance checks across channels. Flag violations before they go live.",
        },
      ]}
      governance="Brand access logged. Asset usage tracked. Compliance violations documented with full audit trail."
      connectors={[
        "Social Media",
        "Website CMS",
        "Email Platform",
        "Ad Platforms",
        "Print Services",
        "Digital Signage",
      ]}
      metrics={[
        "Brand Consistency Score",
        "Asset Usage Rate",
        "Compliance Violations",
        "Time to Brand Approval",
        "Touchpoint Coverage",
      ]}
    />
  );
}
