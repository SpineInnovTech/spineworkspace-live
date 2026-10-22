import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

/**
 * /platform/spine-network — SpineWorkspace Product Website Content Master
 * (Refined, 22 Oct 2026), section 08. Copy verbatim. One H1 per page (26.H).
 */
const hero = ROUTE_HERO["/platform/spine-network"];

const SECTIONS = [
  {
    id: "sn-mcp",
    eyebrow: "SPINE NETWORK MCP",
    title: "A governed interface to business context and capabilities.",
    body: [
      "Compatible hosts can use the Model Context Protocol to request context or capabilities within an authorized scope.",
      "Discovery identifies an available capability. Each request still needs authority to read the relevant information or perform the operation.",
    ],
  },
  {
    id: "sn-bridge",
    eyebrow: "CONTINUITY BRIDGE",
    title: "Carry the permitted checkpoint forward.",
    body: [
      "Carry work references, evidence, decisions and remaining steps into the next compatible environment. The receiving environment gets only the context it is permitted to use.",
    ],
  },
  {
    id: "sn-discovery",
    eyebrow: "DISCOVERY",
    title: "Understand what the environment actually exposes.",
    body: [
      "Discover applications, tools, MCP servers, plugins, skills, agents and model capabilities through the interfaces an environment authorizes and exposes.",
      "A host connection does not imply access to every conversation, file, model or tool in that host. Capability availability may change and must be evaluated accordingly.",
    ],
  },
  {
    id: "sn-authority",
    eyebrow: "AUTHORITY ON BOTH SIDES",
    title: "Each side keeps its own controls.",
    body: [
      "Each host or source enforces its own identity, connection and tool-access boundaries. SpineWorkspace independently evaluates its context scope and the authority for requested work.",
      "Continuing a work checkpoint does not bypass either side's controls.",
    ],
  },
] as const;

export function SpineNetworkPage() {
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
            <p className="ws-eyebrow">{section.eyebrow}</p>
            <h2 id={section.id}>{section.title}</h2>
          </div>
          <div className="ws-prose-stack">
            {section.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      ))}

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="sn-final">
        <div>
          <p className="ws-eyebrow">ACCESS, AUTHORITY AND EVIDENCE</p>
          <h2 id="sn-final">Explore security and governance.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/security">
            Explore security and governance <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/connections">
            Understand connections
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
