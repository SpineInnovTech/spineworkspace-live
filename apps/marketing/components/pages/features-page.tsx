import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { PRODUCT_FEATURES } from "@/lib/marketing-product-features";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/features"];

export function FeaturesPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="features-list">
        <div className="ws-section-intro">
          <h2 id="features-list">Capabilities in the workspace</h2>
          <p className="ws-section-lead">
            Features are how governed context becomes daily work — not a separate SKU list. Depth for
            each area lives on the Platform pages.
          </p>
        </div>
        <ul className="ws-card-grid">
          {PRODUCT_FEATURES.map((feature) => (
            <li key={feature.name}>
              <article className="ws-content-card h-full">
                <h3>{feature.name}</h3>
                <p>{feature.summary}</p>
                {feature.href ? (
                  <Link className="ws-story-link" href={feature.href}>
                    Learn more <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ) : null}
              </article>
            </li>
          ))}
        </ul>
      </section>

      <PageFinalCta
        titleId="features-final"
        title="Match features to a workflow you own."
        lead="Start with Account Success or Technical Account Success, or discuss another responsibility."
        actions={[
          { href: "/solutions", label: "Explore solutions" },
          { href: "/get-started", label: "Get started", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
