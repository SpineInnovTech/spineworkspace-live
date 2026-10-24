import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { InquiryForm } from "@/components/inquiry-form";
import { PageHeroVisual } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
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
      <section className="ws-page-hero" aria-labelledby="get-started-title">
        <div className="ws-page-hero-copy">
          <p className="ws-eyebrow">{hero.eyebrow}</p>
          <h1 id="get-started-title" className="ws-page-title">
            {hero.heading}
          </h1>
          {hero.intro.map((paragraph) => (
            <p className="ws-page-lead" key={paragraph}>
              {paragraph}
            </p>
          ))}
        </div>
        <div className="ws-page-hero-visual">
          <PageHeroVisual slug="connect" />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <section className="ws-content-section" aria-labelledby="get-started-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="get-started-form-title">Tell us where to begin.</h2>
          </header>
          {/* Section 26.G: editable query preselection; form never fakes
              success and posts to no fabricated destination. */}
          <Suspense fallback={null}>
            <InquiryForm variant="evaluation" />
          </Suspense>
        </div>
      </section>

      <section className="ws-content-section ws-content-section-soft" aria-labelledby="get-started-next-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>02</span>
            <h2 id="get-started-next-title">What happens next</h2>
          </header>
          <div className="ws-card-grid">
            {NEXT_STEPS.map((step) => (
              <article className="ws-content-card" key={step.title}>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </article>
            ))}
          </div>
          <p className="ws-home-note">
            Evaluating as a design partner? Tell us what you want to learn and how your team could help
            evaluate a concrete workflow. Participation and scope can be discussed as part of the same
            inquiry.
          </p>
          <Link className="ws-story-link" href="/contact">
            Ask a question first <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
