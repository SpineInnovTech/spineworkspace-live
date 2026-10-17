import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";

export const metadata: Metadata = {
  title: "Contact SpineWorkspace | Product and Enterprise Inquiries",
  description:
    "Talk to the SpineWorkspace team about an organization deployment, AI-host connection, integration, or security requirement.",
};

export default function ContactPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="contact-title">
        <h1 id="contact-title" className="ws-recognition ws-page-title">
          Let&rsquo;s understand the work you need to connect.
        </h1>
        <p className="ws-prose ws-lead">
          Tell us where context breaks down today: across accounts, handoffs, systems, AI hosts, or
          approval workflows. We can help you determine the right starting point and what is supported
          in your environment.
        </p>
      </section>
      <section className="ws-story-section">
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
          <label className="ws-field">
            <span>What would you like to explore?</span>
            <select name="topic" defaultValue="">
              <option value="" disabled>
                Select one
              </option>
              <option>Host connection</option>
              <option>Team workspace</option>
              <option>Enterprise security</option>
              <option>Integration</option>
              <option>Other</option>
            </select>
          </label>
          <label className="ws-field">
            <span>AI host or business systems involved (optional)</span>
            <input type="text" name="systems" />
          </label>
          <label className="ws-field ws-field-wide">
            <span>What problem are you trying to solve?</span>
            <textarea name="problem" rows={5} />
          </label>
          <div className="ws-cta-row">
            <button className="ws-btn ws-btn-primary" type="submit">
              Send inquiry
            </button>
          </div>
          <p className="ws-note">
            Submission opens your email client. A hosted intake form with confirmation will replace this
            once the backend and privacy notice are approved.
          </p>
        </form>
      </section>
    </ProductFrame>
  );
}
