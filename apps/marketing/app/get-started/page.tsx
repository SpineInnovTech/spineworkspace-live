import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHeroVisual } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

const hero = ROUTE_HERO["/get-started"];

export const metadata: Metadata = {
  title: hero.title,
  description: hero.description,
  alternates: { canonical: "/get-started" },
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
        <PageHeroVisual slug="connect" />
      </section>

      <section className="ws-content-section" aria-labelledby="get-started-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="get-started-form-title">Tell us where to begin.</h2>
          </header>
          {/* Form posts only after a monitored destination and durable acceptance
              exist (section 26.G). Until then it opens the visitor's mail client. */}
          <form className="ws-form" action="mailto:hello@spineworkspace.com" method="post" encType="text/plain">
            <label className="ws-field">
              <span>Your name</span>
              <input type="text" name="name" required autoComplete="name" />
            </label>
            <label className="ws-field">
              <span>Work email</span>
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label className="ws-field">
              <span>Company or organization</span>
              <input type="text" name="organization" required autoComplete="organization" />
            </label>
            <label className="ws-field">
              <span>Your role or responsibility</span>
              <input type="text" name="responsibility" />
            </label>
            <label className="ws-field ws-field-wide">
              <span>What would you like to evaluate?</span>
              <select name="workflow" defaultValue="">
                <option value="" disabled>
                  Select one
                </option>
                <option>Account Success</option>
                <option>Technical Account Success</option>
                <option>Another workflow</option>
              </select>
            </label>
            <label className="ws-field ws-field-wide">
              <span>Which tools or environments are involved?</span>
              <input type="text" name="environment" placeholder="List names only." />
            </label>
            <label className="ws-field ws-field-wide">
              <span>What decision or handoff would you like to improve?</span>
              <textarea
                name="goal"
                rows={5}
                required
                placeholder="Describe the work, who is responsible and where the context is currently fragmented."
              />
            </label>
            <div className="ws-cta-row">
              <button className="ws-btn ws-btn-primary" type="submit">
                Request an evaluation
              </button>
            </div>
            <div className="ws-note">
              <p>Keep credentials and confidential customer records out of this form. A brief description is enough to start.</p>
            </div>
          </form>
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
