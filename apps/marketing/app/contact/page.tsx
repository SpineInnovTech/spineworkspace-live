import { SPINE_OPEN_GRAPH_IMAGES } from "@/lib/spine-social";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";

import { InquiryForm } from "@/components/inquiry-form";
import { ProductFrame } from "@/components/product-frame";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

const hero = ROUTE_HERO["/contact"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/contact" },
  openGraph: {
    images: SPINE_OPEN_GRAPH_IMAGES,
    title: hero.title,
    description: hero.description,
    url: "/contact",
  },
};

export default function ContactPage() {
  return (
    <ProductFrame>
      <section className="ws-page-hero ws-page-hero-centered" aria-labelledby="contact-title">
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

        </div>
      </section>

      <section className="ws-content-section" aria-labelledby="contact-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <h2 id="contact-form-title">How can we help?</h2>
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
            <h2 id="contact-company-title">Looking for the company?</h2>
          </header>
          <p className="ws-prose">
            For company and partnership inquiries, contact Spine InnovTech.
          </p>
          <a className="ws-story-link" href={`${SITE_LINKS.corporate}/contact`}>
            Contact Spine InnovTech <ArrowRight size={15} />
          </a>
        </div>
      </section>

    </ProductFrame>
  );
}
