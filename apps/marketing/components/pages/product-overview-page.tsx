import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { PRODUCT_OVERVIEW_SECTIONS } from "@/lib/marketing-product-features";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

const hero = ROUTE_HERO["/product"];

export function ProductOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="product-lead">
        <div className="ws-section-intro">
          <h2 id="product-lead">What SpineWorkspace is</h2>
        </div>
        <p className="ws-prose">{PRODUCT_OVERVIEW_SECTIONS.lead}</p>
        <p className="ws-home-principle">
          Source systems stay authoritative. Authority stays with people. Context stays with the work.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="product-explore">
        <div className="ws-section-intro">
          <h2 id="product-explore">Explore the product</h2>
        </div>
        <div className="ws-card-grid">
          {PRODUCT_OVERVIEW_SECTIONS.pillars.map((item) => (
            <article className="ws-content-card" key={item.href}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <Link className="ws-story-link" href={item.href}>
                {item.title} <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="ws-home-section" aria-labelledby="product-auth">
        <div className="ws-section-intro">
          <h2 id="product-auth">Sign in or start an evaluation</h2>
        </div>
        <p className="ws-prose">
          Use your organization&apos;s SpineWorkspace account, or begin a scoped evaluation conversation
          with our team.
        </p>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-primary" href={SITE_LINKS.signup}>
            Create account <ArrowRight size={16} aria-hidden="true" />
          </a>
          <a className="ws-btn ws-btn-secondary" href={SITE_LINKS.login}>
            Sign in
          </a>
          <Link className="ws-btn ws-btn-ghost" href="/get-started">
            Get started
          </Link>
        </div>
      </section>

      <PageFinalCta
        titleId="product-final"
        title="See the workspace on a real account decision."
        actions={[
          { href: "/demo", label: "Walk through an example" },
          { href: "/contact", label: "Contact for evaluation", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
