import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { FeatureGlyph } from "@/components/marketing-visuals";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";

export const metadata: Metadata = {
  title: "Contact Spine Workspace | Product and Enterprise Inquiries",
  description:
    "Talk to the Spine Workspace team about an organization deployment, AI-host connection, integration, or security requirement.",
};

const STARTING_POINTS = [
  { title: "Host connection", body: "Connect a compatible AI host through governed access." },
  { title: "Team workspace", body: "Start with one role, workflow, and shared business context." },
  { title: "Security review", body: "Discuss identity, scope, policy, and deployment needs." },
] as const;

export default function ContactPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="contact-title"
        eyebrow="Talk to the product team"
        title="Let’s understand the work you need to connect."
        lead="Tell us where context breaks today: across accounts, handoffs, systems, AI hosts, or approval workflows."
        visualSlug="connect"
        primary={{ label: "Start your workspace", href: SITE_LINKS.signup }}
        secondary={{ label: "Explore product", href: "/product" }}
      />

      <section className="ws-content-section" aria-labelledby="contact-form-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="contact-form-title">Begin with one real workflow.</h2>
          </header>
          <div className="ws-contact-layout">
            <form className="ws-form" action="mailto:hello@spineworkspace.com" method="post" encType="text/plain">
              <label className="ws-field">
                <span>Work email</span>
                <input type="email" name="email" required autoComplete="email" />
              </label>
              <label className="ws-field">
                <span>Name</span>
                <input type="text" name="name" required autoComplete="name" />
              </label>
              <label className="ws-field">
                <span>Organization</span>
                <input type="text" name="organization" autoComplete="organization" />
              </label>
              <label className="ws-field">
                <span>Role</span>
                <input type="text" name="role" />
              </label>
              <label className="ws-field ws-field-wide">
                <span>What would you like to explore?</span>
                <select name="topic" defaultValue="">
                  <option value="" disabled>Select one</option>
                  <option>Host connection</option>
                  <option>Team workspace</option>
                  <option>Enterprise security</option>
                  <option>Integration</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="ws-field ws-field-wide">
                <span>AI host or business systems involved</span>
                <input type="text" name="systems" />
              </label>
              <label className="ws-field ws-field-wide">
                <span>What problem are you trying to solve?</span>
                <textarea name="problem" rows={5} />
              </label>
              <div className="ws-cta-row">
                <button className="ws-btn ws-btn-primary" type="submit">Send inquiry</button>
              </div>
              <div className="ws-note">
                <p>
                  Submission opens your email client. A hosted form will replace this only after its
                  backend and privacy notice are approved.
                </p>
              </div>
            </form>

            <aside className="ws-contact-aside" aria-label="Common starting points">
              <p className="ws-eyebrow">Common starting points</p>
              {STARTING_POINTS.map((point) => (
                <article className="ws-contact-card" key={point.title}>
                  <FeatureGlyph label={point.title} />
                  <div>
                    <h3>{point.title}</h3>
                    <p>{point.body}</p>
                  </div>
                </article>
              ))}
            </aside>
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
