import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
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
      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="solutions-customer">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <p className="ws-eyebrow font-mono text-xs font-bold uppercase tracking-wider text-[#0055B8]">
              CUSTOMER COMMITMENTS & REVENUE VELOCITY
            </p>
            <h2 id="solutions-customer" className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              Account Success, Sales, and Revenue Operations
            </h2>
            <p className="ws-lead mt-3 text-base sm:text-lg text-[#4E607A]">
              Understand customer goals, relationships, support history, and commitments together. Prepare account decisions with the full evidence graph in view.
            </p>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {customerFocus.map((item) => {
              const content = domainDoorContent(item.id);
              return (
                <MagicCard
                  as="article"
                  className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                  innerClassName="flex flex-col justify-between gap-4 p-6 text-left"
                  key={item.id}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#D6E8F8] pb-2">
                      <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{item.navLabel}</h3>
                      <span className="font-mono text-xs font-semibold text-[#0055B8]">
                        {item.hostLabel}.spineworkspace.com
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4E607A]">{content.hero.description}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                    <Link className="ws-story-link inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055B8] hover:text-[#0055B8]" href={doorHref(item.id)}>
                      Explore {item.navLabel} <ArrowRight size={15} />
                    </Link>
                    <Link
                      href={`${item.apexPath}#pricing`}
                      className="text-xs text-[#526479] underline hover:text-[#082B5E]"
                    >
                      Pricing
                    </Link>
                  </div>
                </MagicCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Group 2: Delivery, Engineering & Growth */}
      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="solutions-delivery">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <p className="ws-eyebrow font-mono text-xs font-bold uppercase tracking-wider text-[#0055B8]">
              DELIVERY, PRODUCT & CAMPAIGNS
            </p>
            <h2 id="solutions-delivery" className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              Support, Services, Engineering & Marketing
            </h2>
            <p className="ws-lead mt-3 text-base sm:text-lg text-[#4E607A]">
              Connect technical reality, code changes, client deliverables, and marketing attribution directly to customer commitments and revenue impact.
            </p>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {deliveryAndEng.map((item) => {
              const content = domainDoorContent(item.id);
              return (
                <MagicCard
                  as="article"
                  className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                  innerClassName="flex flex-col justify-between gap-4 p-6 text-left"
                  key={item.id}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#D6E8F8] pb-2">
                      <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{item.navLabel}</h3>
                      <span className="font-mono text-xs font-semibold text-[#0055B8]">
                        {item.hostLabel}.spineworkspace.com
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4E607A]">{content.hero.description}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                    <Link className="ws-story-link inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055B8] hover:text-[#0055B8]" href={doorHref(item.id)}>
                      Explore {item.navLabel} <ArrowRight size={15} />
                    </Link>
                    <Link
                      href={`${item.apexPath}#pricing`}
                      className="text-xs text-[#526479] underline hover:text-[#082B5E]"
                    >
                      Pricing
                    </Link>
                  </div>
                </MagicCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Group 3: Operations, Governance & Corporate Truth */}
      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="solutions-operations">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <p className="ws-eyebrow font-mono text-xs font-bold uppercase tracking-wider text-[#0055B8]">
              EXECUTIVE TRUTH & GOVERNANCE
            </p>
            <h2 id="solutions-operations" className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              Founder Operations, Finance, HR & Legal
            </h2>
            <p className="ws-lead mt-3 text-base sm:text-lg text-[#4E607A]">
              Unify cross-department signals, contracts, cash flow, and talent management with immutable audit lineage and strict personal privacy boundaries.
            </p>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {orgAndOps.map((item) => {
              const content = domainDoorContent(item.id);
              return (
                <MagicCard
                  as="article"
                  className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs"
                  innerClassName="flex flex-col justify-between gap-4 p-6 text-left"
                  key={item.id}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 border-b border-[#D6E8F8] pb-2">
                      <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{item.navLabel}</h3>
                      <span className="font-mono text-xs font-semibold text-[#0055B8]">
                        {item.hostLabel}.spineworkspace.com
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4E607A]">{content.hero.description}</p>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-3 pt-3">
                    <Link className="ws-story-link inline-flex items-center gap-1.5 text-sm font-semibold text-[#0055B8] hover:text-[#0055B8]" href={doorHref(item.id)}>
                      Explore {item.navLabel} <ArrowRight size={15} />
                    </Link>
                    <Link
                      href={`${item.apexPath}#pricing`}
                      className="text-xs text-[#526479] underline hover:text-[#082B5E]"
                    >
                      Pricing
                    </Link>
                  </div>
                </MagicCard>
              );
            })}
          </div>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="solutions-pricing-summary">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="solutions-pricing-summary" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">
              Domain-based pricing & capacity
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[#3A506B]">
            Every solution domain provides transparent pricing from Free to Organization tiers with capacity estimators for your specific systems of record. Explore our{" "}
            <Link className="ws-story-link text-[#0055B8] underline hover:text-[#0055B8]" href="/pricing">
              domain pricing overview
            </Link>{" "}
            to calculate your team investment.
          </p>
        </div>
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
