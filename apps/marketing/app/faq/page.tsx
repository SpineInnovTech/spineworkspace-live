import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { FAQ_ITEMS } from "@/lib/solutions-and-resources";

export const metadata: Metadata = {
  title: "FAQs | SpineWorkspace",
  description:
    "Answers about SpineWorkspace, host connections, Spine Network MCP, business context, approvals, source systems, and access.",
};

export default function FaqPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="faq-title">
        <h1 id="faq-title" className="ws-recognition ws-page-title">
          Questions worth answering clearly.
        </h1>
      </section>
      <section className="ws-story-section">
        <div className="ws-faq">
          {FAQ_ITEMS.map((item) => (
            <details className="ws-faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <div className="ws-cta-row" style={{ marginTop: "2rem" }}>
          <a className="ws-btn ws-btn-primary" href="https://app.spineworkspace.com/signup">
            Get started
          </a>
          <a className="ws-btn ws-btn-secondary" href="/contact">
            Contact the team
          </a>
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
