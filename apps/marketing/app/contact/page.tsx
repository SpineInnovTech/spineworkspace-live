import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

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
        <PageHeroVisual slug="connect" />
      </section>

      <section className="ws-content-section" aria-labelledby="contact-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="contact-form-title">What would you like to discuss?</h2>
          </header>
          <form className="ws-form" action="mailto:hello@spineworkspace.com" method="post" encType="text/plain">
            <label className="ws-field">
              <span>Your name</span>
              <input type="text" name="name" required autoComplete="name" />
            </label>
            <label className="ws-field">
              <span>Email address</span>
              <input type="email" name="email" required autoComplete="email" />
            </label>
            <label className="ws-field">
              <span>Company or organization</span>
              <input type="text" name="organization" autoComplete="organization" />
            </label>
            <label className="ws-field ws-field-wide">
              <span>Inquiry topic</span>
              <select name="topic" defaultValue="">
                <option value="" disabled>
                  Select one
                </option>
                <option>Product evaluation</option>
                <option>Product walkthrough</option>
                <option>Workflow fit</option>
                <option>Architecture</option>
                <option>Connections &amp; hosts</option>
                <option>Pricing</option>
                <option>Security &amp; governance</option>
                <option>Security report</option>
                <option>Design partner</option>
                <option>General product question</option>
              </select>
            </label>
            <label className="ws-field ws-field-wide">
              <span>Your question</span>
              <textarea
                name="message"
                rows={5}
                required
                placeholder="Tell us what you are evaluating and what you need to understand."
              />
            </label>
            <div className="ws-cta-row">
              <button className="ws-btn ws-btn-primary" type="submit">
                Send inquiry
              </button>
            </div>
            <div className="ws-note">
              <p>Please leave credentials and confidential customer information out of the initial message.</p>
            </div>
          </form>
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
