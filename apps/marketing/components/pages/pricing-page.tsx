import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { CANONICAL_LAUNCH_SOLUTIONS } from "@/lib/launch-solutions";
import { domainDoorContent } from "@/lib/domain-door-content";
import { ROUTE_HERO } from "@/lib/route-content";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MagicCard } from "@/components/ui/magic-card";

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
      <section className="relative overflow-hidden border-t border-[#D6E8F8] bg-white py-20 md:py-24" aria-labelledby="domain-pricing-arch">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#CCE3F5] bg-[#EAF5FC] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#0055B8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#006FE8]" />
              DOMAIN-BASED ARCHITECTURE
            </div>
            <h2 id="domain-pricing-arch" className="text-[length:min(28px,var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-[-0.03em] text-[#032D60] sm:text-[length:min(34px,var(--marketing-heading-size))]">
              Pricing Tailored to Each Domain Workspace
            </h2>
            <p className="mt-4 text-[16px] leading-[1.65] text-[#4E607A]">
              SpineWorkspace pricing is domain-specific. Instead of charging generic platform licenses, each workspace is priced according to its authoritative systems of record, AI Twin actions, and team collaboration scope.
            </p>
          </div>

          {/* 13-Domain Pricing Selector Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {domains.map((domain) => {
              const content = domainDoorContent(domain.id);
              return (
                <MagicCard
                  key={domain.id}
                  as="div"
                  className="rounded-2xl border border-[#D6E8F8] bg-white shadow-xs"
                  innerClassName="p-6 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex justify-between items-baseline mb-2">
                      <h3 className="text-lg font-semibold text-[#032D60]">{domain.navLabel}</h3>
                      <Badge variant="outline" className="border-[#CBE5FA] bg-[#EBF7FF] text-[#0055B8] text-xs font-semibold px-2.5 py-0.5 rounded-full">
                        From $0 / mo
                      </Badge>
                    </div>
                    <p className="text-sm text-[#4E607A] leading-relaxed mb-4">
                      {content.hero.description}
                    </p>
                    <div className="text-xs text-[#6B7C93] mb-6 space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-emerald-600 shrink-0" />
                        <span>Free, User Pro ($19/mo), Team ($249/mo)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Check size={14} className="text-emerald-600 shrink-0" />
                        <span>Domain-tailored systems of record</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <Button variant="outline" className="w-full rounded-xl border-[#D6E8F8] text-[#082B5E] hover:bg-[#EBF7FF]" asChild>
                      <Link href={`${domain.apexPath}#pricing`}>
                        View {domain.navLabel} Pricing <ArrowRight size={14} className="ml-1" />
                      </Link>
                    </Button>
                  </div>
                </MagicCard>
              );
            })}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-[#D6E8F8] bg-[#F8FBFF] py-20 md:py-24" aria-labelledby="pricing-scope">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-[#CCE3F5] bg-[#EAF5FC] px-3 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#0055B8]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#006FE8]" />
              EVALUATION METHODOLOGY
            </div>
            <h2 id="pricing-scope" className="text-[length:min(28px,var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-[-0.03em] text-[#032D60] sm:text-[length:min(34px,var(--marketing-heading-size))]">
              Define the first workflow
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {SCOPE.map((item) => (
              <MagicCard key={item.title} as="article" className="rounded-2xl border border-[#D6E8F8] bg-white shadow-xs" innerClassName="p-6">
                <h3 className="text-base font-semibold text-[#032D60]">{item.title}</h3>
                <p className="mt-2 text-sm text-[#4E607A] leading-relaxed">{item.body}</p>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-[#D6E8F8] bg-white py-20 md:py-24" aria-labelledby="pricing-terms">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 text-center">
          <h2 id="pricing-terms" className="text-[length:min(28px,var(--marketing-heading-size))] font-semibold leading-[1.15] tracking-[-0.03em] text-[#032D60] sm:text-[length:min(34px,var(--marketing-heading-size))]">
            Discuss commercial terms with the scope in view
          </h2>
          <p className="mt-4 max-w-2xl mx-auto text-[16px] text-[#4E607A] leading-relaxed">
            Confirm the evaluation arrangement, included capabilities, responsibilities, third-party
            requirements and commercial terms before you proceed.
          </p>
          <div className="mt-8 flex justify-center">
            <Button size="lg" className="rounded-xl bg-gradient-to-b from-[#006FE8] to-[#0055B8] text-white shadow-sm hover:from-[#0062CC] hover:to-[#00489E]" asChild>
              <Link href="/contact?topic=pricing">
                Contact us about pricing <ArrowRight size={16} className="ml-1.5" />
              </Link>
            </Button>
          </div>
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
