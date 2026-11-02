import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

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

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const evaluation = params.topic === "evaluation";
  return (
    <ProductFrame>
      <PageHero compact badge="Contact" headline="Let’s talk." subhead="Tell us what your team needs. We’ll help you find the next step." />

      <section
        className="ws-content-section py-6 sm:py-8 border-b border-[var(--iw-border)] bg-white"
        aria-labelledby="contact-form-title"
      >
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-5 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[var(--iw-primary-hover)] mb-2">
              01
            </span>
            <h2
              id="contact-form-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]"
            >
              What would you like to discuss?
            </h2>
          </header>
          {/* Section 26.G: editable topic preselection; form never fakes
              success and posts to no fabricated destination. */}
          <Suspense fallback={null}>
            <InquiryForm variant={evaluation ? "evaluation" : "contact"} />
          </Suspense>
        </div>
      </section>

      <section
        className="ws-content-section ws-content-section-soft py-16 sm:py-20 bg-[var(--iw-ice)] border-b border-[var(--iw-border)]"
        aria-labelledby="contact-company-title"
      >
        <div className="ws-content-section-inner mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <header className="ws-content-section-heading mb-6 max-w-2xl">
            <span className="inline-block text-[12px] font-bold uppercase tracking-wider text-[var(--iw-primary-hover)] mb-2">
              02
            </span>
            <h2
              id="contact-company-title"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]"
            >
              Looking for the company?
            </h2>
          </header>
          <p className="ws-prose max-w-2xl text-[15px] leading-relaxed text-[var(--iw-text-secondary)] mb-6">
            For corporate, partnership, research, career and media inquiries, contact Spine
            InnovTech.
          </p>
          <a
            className="ws-story-link inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--iw-primary-hover)] hover:text-[var(--iw-primary-hover)]"
            href={`${SITE_LINKS.corporate}/contact`}
          >
            Contact Spine InnovTech <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
