import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { InquiryForm } from "@/components/inquiry-form";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { ROUTE_HERO } from "@/lib/route-content";
const hero = ROUTE_HERO["/get-started"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/get-started" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/get-started",
  },
};

const NEXT_STEPS = [
  { title: "Review the fit", body: "Discuss the responsibility, required context and systems involved." },
  {
    title: "Establish the scope",
    body: "Confirm supported access paths, available capabilities, review conditions and commercial terms.",
  },
  {
    title: "Define useful evidence",
    body: "Agree what the evaluation should demonstrate and how to assess the result.",
  },
] as const;

export default function GetStartedPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-content-section py-16 sm:py-20 border-b border-[#D9E4EF] bg-white" aria-labelledby="get-started-form-title">
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-10 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[#006FE8] mb-2">01</span>
            <h2 id="get-started-form-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">Tell us where to begin.</h2>
          </header>
          {/* Section 26.G: editable query preselection; form never fakes
              success and posts to no fabricated destination. */}
          <Suspense fallback={null}>
            <InquiryForm variant="evaluation" />
          </Suspense>
        </div>
      </section>

      <section className="ws-content-section ws-content-section-soft py-16 sm:py-20 bg-[#F4F9FD] border-b border-[#D9E4EF]" aria-labelledby="get-started-next-title">
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-10 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[#006FE8] mb-2">02</span>
            <h2 id="get-started-next-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">What happens next</h2>
          </header>
          <div className="ws-card-grid grid gap-6 md:grid-cols-3">
            {NEXT_STEPS.map((step) => (
              <article className="ws-content-card group h-full" key={step.title}>
                <MagicCard gradientColor="#006FE812" className="flex h-full flex-col justify-between rounded-2xl border border-[#D9E4EF] bg-white p-6 sm:p-7 shadow-xs">
                  <div>
                    <h3 className="text-lg font-bold text-[#032D60] mb-3 leading-snug">{step.title}</h3>
                    <p className="text-[14px] sm:text-[15px] leading-relaxed text-[#3A506B]">{step.body}</p>
                  </div>
                </MagicCard>
              </article>
            ))}
          </div>
          <p className="ws-home-note mt-8 max-w-3xl text-[14px] leading-relaxed text-[#526479]">
            Evaluating as a design partner? Tell us what you want to learn and how your team could help
            evaluate a concrete workflow. Participation and scope can be discussed as part of the same
            inquiry.
          </p>
          <div className="mt-4">
            <Link className="ws-story-link inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#006FE8] hover:text-[#0055B8]" href="/contact">
              Ask a question first <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
