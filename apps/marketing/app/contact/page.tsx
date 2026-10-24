import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { InquiryForm } from "@/components/inquiry-form";
import { PageHeroVisual } from "@/components/marketing-visuals";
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
      <section className="ws-page-hero" aria-labelledby="contact-title">
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">{hero.eyebrow}</p>
          <h1 id="contact-title" className="ws-page-title">
            {hero.heading}
          </h1>
          {hero.intro.map((paragraph) => (
            <p className="ws-page-lead" key={paragraph}>
              {paragraph}
            </p>
          ))}
          <div className="ws-cta-row">
            <Link className="ws-btn ws-btn-primary" href="/get-started">
              Start a workflow evaluation <ArrowRight size={16} />
            </Link>
          </div>
        </div>
        <div className="ws-page-hero-visual">
          <PageHeroVisual slug="connect" />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-content-section" aria-labelledby="contact-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="contact-form-title">What would you like to discuss?</h2>
          </header>
          {/* Section 26.G: editable topic preselection; form never fakes
              success and posts to no fabricated destination. */}
          <Suspense fallback={null}>
            <InquiryForm variant="contact" />
          </Suspense>
        </div>
      </section>

      <section className="ws-content-section ws-content-section-soft" aria-labelledby="contact-company-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>02</span>
            <h2 id="contact-company-title">Looking for the company?</h2>
          </header>
          <p className="ws-prose">
            For corporate, partnership, research, career and media inquiries, contact Spine InnovTech.
          </p>
          <a className="ws-story-link" href={`${SITE_LINKS.corporate}/contact`}>
            Contact Spine InnovTech <ArrowRight size={15} />
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
