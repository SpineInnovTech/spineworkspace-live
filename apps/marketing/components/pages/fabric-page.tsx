import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /platform/fabric — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 04. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform/fabric"];

const SECTIONS = [
  {
    id: "fabric-relationships",
    title: "Bring the relationships into view",
    body: [
      "A customer goal can depend on a technical change. That change can be blocked by an incident. The incident can affect a commitment made in a different conversation.",
      "Those relationships connect the source records to the responsibility they affect.",
    ],
  },
  {
    id: "fabric-evidence",
    title: "Keep the evidence attached",
    body: [
      "Inspect the source behind a fact, how current it is and where information conflicts before using it to decide.",
      "An AI interpretation remains distinguishable from an accepted fact or authorized change.",
    ],
  },
  {
    id: "fabric-scope",
    title: "Keep personal and shared knowledge scoped",
    body: [
      "Personal preferences and notes, AI working context and organizational knowledge serve different purposes.",
      "Promotion into shared business knowledge requires authorization. Personal conversations remain within their scope until deliberately shared.",
    ],
  },
  {
    id: "fabric-continue",
    title: "Continue with what was decided",
    body: [
      "Accepted decisions and observed outcomes become part of the context needed for the next step. The work retains the evidence behind its history.",
    ],
  },
] as const;

export function FabricPage() {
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
        </section>
      ))}

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="fabric-final">
        <div>
          <p className="ws-eyebrow">WHERE PEOPLE WORK</p>
          <h2 id="fabric-final">See where people work with this context.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/platform/workbench">
            Explore Workbench <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/get-started">
            Get started
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
