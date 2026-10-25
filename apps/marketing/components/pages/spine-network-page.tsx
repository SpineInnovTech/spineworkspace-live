import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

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

      <section className="ws-home-section" aria-labelledby="sn-points">
        <div className="ws-section-intro">
          <h2 id="sn-points">How work continues across environments</h2>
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
        titleId="sn-final"
        title="Explore security and governance."
        actions={[
          { href: "/security", label: "Explore security and governance" },
          { href: "/connections", label: "Understand connections", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
