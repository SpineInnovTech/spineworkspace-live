import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { USE_CASES } from "@/lib/solutions-and-resources";

export const metadata: Metadata = {
  title: "Use Cases | SpineWorkspace in Everyday Work",
  description:
    "See how governed business context supports account reviews, inbox triage, refund decisions, continuity, and cross-host collaboration.",
};

export default function UseCasesPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="uc-title">
        <h1 id="uc-title" className="ws-recognition ws-page-title">
          Work that starts in one place should not lose its meaning in another.
        </h1>
      </section>
      <section className="ws-story-section">
        <div className="ws-usecases">
          {USE_CASES.map((uc, i) => (
            <article className="ws-usecase" key={uc.title}>
              <p className="ws-usecase-index">Use case {i + 1}</p>
              <h2 className="ws-block-h2">{uc.title}</h2>
              <p className="ws-prose">
                <strong>Situation.</strong> {uc.situation}
              </p>
              <p className="ws-prose">
                <strong>With Spine.</strong> {uc.withSpine}
              </p>
              {uc.boundary ? <p className="ws-note">{uc.boundary}</p> : null}
              <p className="ws-prose">
                <strong>Outcome.</strong> {uc.outcome}
              </p>
            </article>
          ))}
        </div>
        <div className="ws-cta-row" style={{ marginTop: "2rem" }}>
          <a className="ws-btn ws-btn-primary" href="https://app.spineworkspace.com/signup">
            Start with your own workflow
          </a>
        </div>
      </section>
      <ClaimNote />
    </ProductFrame>
  );
}
