import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { PRODUCT_OVERVIEW_SECTIONS } from "@/lib/marketing-product-features";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/product"];

export function ProductOverviewPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="product-lead">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="product-lead" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">What SpineWorkspace is</h2>
          </div>
          <p className="ws-prose max-w-4xl text-base sm:text-lg leading-relaxed text-[#3A506B]">{PRODUCT_OVERVIEW_SECTIONS.lead}</p>
          <p className="ws-home-principle mt-6 border-l-2 border-[#006FE8] pl-4 text-sm font-medium text-[#526479]">
            Source systems stay authoritative. Authority stays with people. Context stays with the work.
          </p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="product-explore">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="product-explore" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">Explore the product</h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PRODUCT_OVERVIEW_SECTIONS.pillars.map((item) => (
              <MagicCard as="article" className="ws-content-card h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left" key={item.href}>
                <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{item.title}</h3>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{item.body}</p>
                <Link className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006FE8] hover:text-[#0055B8]" href={item.href}>
                  {item.title} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </MagicCard>
            ))}
          </div>
        </div>
      </section>

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="product-solutions">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="product-solutions" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">Explore domain solutions or start an evaluation</h2>
          </div>
          <p className="ws-prose max-w-3xl text-base leading-relaxed text-[#3A506B]">
            Choose your domain door to sign in or explore solutions, or begin a scoped evaluation conversation
            with our team.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-4">
            <Link className="ws-btn ws-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#006FE8] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0055B8]" href="/solutions">
              Explore domain solutions <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link className="ws-btn ws-btn-ghost inline-flex h-11 items-center justify-center rounded-xl border border-[#CBE5FA] bg-white px-6 text-sm font-semibold text-[#082B5E] transition hover:bg-[#EBF7FF]" href="/get-started">
              Get started
            </Link>
          </div>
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
