import type { Metadata } from "next";

import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, SolutionGrid } from "@/components/product-sections";
import { SOLUTION_DOCS, SOLUTION_OVERVIEW } from "@/lib/solutions-and-resources";

export const metadata: Metadata = {
  title: SOLUTION_OVERVIEW.seoTitle,
  description: SOLUTION_OVERVIEW.metaDescription,
};

const FEATURED = [
  "account-success",
  "business-operations",
  "revenue",
  "founders",
  "teams",
  "finance",
  "procurement",
  "marketing",
  "product-engineering",
  "service-support",
  "it-administration",
  "personal-workspace",
  "technical-account-success",
  "knowledge-records",
  "people-legal",
] as const;

export default function SolutionsPage() {
  return (
    <ProductFrame>
      <section className="ws-hero" aria-labelledby="solutions-title">
        <h1 id="solutions-title" className="ws-recognition ws-page-title">
          {SOLUTION_OVERVIEW.title}
        </h1>
        <p className="ws-prose ws-lead">{SOLUTION_OVERVIEW.lead}</p>
      </section>

      <section className="ws-story-section" aria-labelledby="by-outcome">
        <h2 id="by-outcome" className="ws-block-h2">
          Solutions by outcome and team
        </h2>
        <ul className="ws-solution-grid">
          {FEATURED.map((slug) => {
            const doc = SOLUTION_DOCS[slug];
            if (!doc) return null;
            return (
              <li key={slug}>
                <a className="ws-solution-cell" href={`/solutions/${slug}`}>
                  <strong>{doc.name}</strong>
                  <span>{doc.metaDescription}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ws-story-section" aria-labelledby="by-lens">
        <h2 id="by-lens" className="ws-block-h2">
          Sign in through the lens you work in
        </h2>
        <p className="ws-prose">
          Same workspace. Same tenant. The lens is the work you already do. It is not a separate product.
        </p>
        <SolutionGrid />
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
