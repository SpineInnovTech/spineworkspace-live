import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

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

      <section className="ws-home-section" aria-labelledby="wb-points">
        <div className="ws-section-intro">
          <h2 id="wb-points">Where the work happens</h2>
        </div>
        <div className="ws-card-grid">
          {SECTIONS.map((section) => (
            <article className="ws-content-card" key={section.id}>
              <h3 id={section.id}>{section.title}</h3>
              <p>{lead(section.body[0] ?? "")}</p>
            </article>
          ))}
        </div>
        <p className="ws-home-note">
          A view determines what is relevant to you. Authorization determines what you can see and do.
        </p>
      </section>

      <PageFinalCta
        titleId="wb-final"
        title="Prepare the next step with your Twin."
        actions={[
          { href: "/platform/twin", label: "Meet your Twin" },
          { href: "/demo", label: "Walk through an example", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
