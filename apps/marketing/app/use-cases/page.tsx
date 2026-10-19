import type { Metadata } from "next";

import { MarketingPageHero } from "@/components/marketing-page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { SITE_LINKS } from "@/lib/site-links";
import { USE_CASES } from "@/lib/solutions-and-resources";

export const metadata: Metadata = {
  title: "Use Cases | Spine Workspace in Everyday Work",
  description:
    "See how governed business context supports account reviews, inbox triage, refund decisions, continuity, and cross-host collaboration.",
};

export default function UseCasesPage() {
  return (
    <ProductFrame>
      <MarketingPageHero
        id="use-cases-title"
        eyebrow="Everyday work"
        title="Keep the meaning when work changes hands."
        lead="See how one source-linked business thread can support understanding, review, action, and follow-through."
        visualSlug="workbench"
        primary={{ label: "Start your workspace", href: SITE_LINKS.signup }}
        secondary={{ label: "Explore solutions", href: "/solutions" }}
      />

      <section className="ws-content-section" aria-labelledby="use-case-list-title">
        <div className="ws-content-section-inner">
          <header className="ws-content-section-heading">
            <span>01</span>
            <h2 id="use-case-list-title">One thread through the work.</h2>
          </header>
          <div className="ws-usecases">
            {USE_CASES.map((useCase, index) => (
              <article className="ws-usecase" key={useCase.title}>
                <p className="ws-usecase-index">Use case {String(index + 1).padStart(2, "0")}</p>
                <h3 className="ws-block-h2">{useCase.title}</h3>
                <div className="ws-usecase-flow">
                  <p><strong>Situation</strong>{useCase.situation}</p>
                  <p><strong>With Spine</strong>{useCase.withSpine}</p>
                  <p><strong>Outcome</strong>{useCase.outcome}</p>
                </div>
                {useCase.boundary ? <div className="ws-note"><p>{useCase.boundary}</p></div> : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
