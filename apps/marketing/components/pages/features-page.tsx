import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { PRODUCT_FEATURES } from "@/lib/marketing-product-features";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/features"];

export function FeaturesPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="features-list">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="features-list" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">Capabilities in the workspace</h2>
            <p className="ws-section-lead mt-3 text-base sm:text-lg text-[#4E607A]">
              Features are how governed context becomes daily work — not a separate SKU list. Depth for
              each area lives on the Platform pages.
            </p>
          </div>
          <ul className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_FEATURES.map((feature) => (
              <li key={feature.name}>
                <MagicCard as="article" className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
                  <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{feature.name}</h3>
                  <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{feature.summary}</p>
                  {feature.href ? (
                    <Link className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006FE8] hover:text-[#0055B8]" href={feature.href}>
                      Learn more <ArrowRight size={15} aria-hidden="true" />
                    </Link>
                  ) : null}
                </MagicCard>
              </li>
            ))}
          </ul>
        </div>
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
