import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { WorkbenchHeroPreview } from "@/components/workbench/workbench-hero-preview";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /platform/workbench — SpineWorkspace Product Website Content Master
 * (Refined, 22 Oct 2026), section 05. Copy verbatim. One H1 per page (26.H).
 */
const hero = ROUTE_HERO["/platform/workbench"];

const SECTIONS = [
  {
    id: "wb-views",
    title: "Views shaped by responsibility",
    body: [
      "An account owner, a technical lead and an approver can work from consistent context through views matched to their responsibilities and permissions.",
    ],
  },
  {
    id: "wb-canvas",
    title: "Canvas for the work behind the decision",
    body: [
      "Use Canvas to bring notes, connected information, evidence and proposals into a working page. Keep the reasoning with the account or commitment it supports.",
    ],
  },
  {
    id: "wb-review",
    title: "Review without losing the story",
    body: [
      "Inspect proposals alongside their evidence. See which decisions are pending and which outcomes still need attention.",
    ],
  },
  {
    id: "wb-twin",
    title: "Work with your Twin in context",
    body: [
      "Ask the Twin about the work you are reviewing. Refine an interpretation or prepare a next step while keeping the supporting business context available.",
    ],
  },
] as const;

export function WorkbenchPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      {SECTIONS.map((section, index) => (
        <section
          className={`ws-home-section ${index % 2 === 1 ? "ws-home-section-soft" : ""}`}
          aria-labelledby={section.id}
          key={section.id}
        >
          <div className="ws-section-intro">
            <h2 id={section.id}>{section.title}</h2>
          </div>
          <div className="ws-prose-stack">
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {index === 0 ? (
            <div className="ws-workbench-page-preview">
              <WorkbenchHeroPreview />
              <p className="ws-illustrative-label">Illustrative view</p>
            </div>
          ) : null}
        </section>
      ))}

      <section className="ws-home-section" aria-label="What a view and authorization determine">
        <p className="ws-home-note">
          A view determines what is relevant to you. Authorization determines what you can see and do.
        </p>
      </section>

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="wb-final">
        <div>
          <p className="ws-eyebrow">MEET YOUR TWIN</p>
          <h2 id="wb-final">Prepare the next step with your Twin.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/platform/twin">
            Meet your Twin <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/demo">
            Walk through an example
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
