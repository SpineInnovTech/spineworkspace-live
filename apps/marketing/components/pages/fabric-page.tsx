import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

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

      <section className="ws-home-section" aria-labelledby="fabric-points">
        <div className="ws-section-intro">
          <h2 id="fabric-points">What Fabric keeps in view</h2>
        </div>
        <div className="ws-card-grid">
          {SECTIONS.map((section) => (
            <article className="ws-content-card" key={section.id}>
              <h3 id={section.id}>{section.title}</h3>
              <p>{lead(section.body[0] ?? "")}</p>
            </article>
          ))}
        </div>
      </section>

      <PageFinalCta
        titleId="fabric-final"
        title="See where people work with this context."
        actions={[
          { href: "/platform/workbench", label: "Explore Workbench" },
          { href: "/get-started", label: "Get started", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
