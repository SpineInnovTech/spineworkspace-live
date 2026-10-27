import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { InquiryForm } from "@/components/inquiry-form";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

const hero = ROUTE_HERO["/contact"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: hero.title,
    description: hero.description,
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-content-section py-16 sm:py-20 border-b border-[#D9E4EF] bg-white" aria-labelledby="contact-form-title">
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-10 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[#0055B8] mb-2">01</span>
            <h2 id="contact-form-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">What would you like to discuss?</h2>
          </header>
          {/* Section 26.G: editable topic preselection; form never fakes
              success and posts to no fabricated destination. */}
          <Suspense fallback={null}>
            <InquiryForm variant="contact" />
          </Suspense>
        </div>
      </section>

      <section className="ws-content-section ws-content-section-soft py-16 sm:py-20 bg-[#F4F9FD] border-b border-[#D9E4EF]" aria-labelledby="contact-company-title">
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-6 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[#0055B8] mb-2">02</span>
            <h2 id="contact-company-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">Looking for the company?</h2>
          </header>
          <p className="ws-prose max-w-2xl text-[15px] leading-relaxed text-[#3A506B] mb-6">
            For corporate, partnership, research, career and media inquiries, contact Spine InnovTech.
          </p>
          <a className="ws-story-link inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0055B8] hover:text-[#0055B8]" href={`${SITE_LINKS.corporate}/contact`}>
            Contact Spine InnovTech <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
