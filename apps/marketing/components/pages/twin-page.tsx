import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { lead } from "@/lib/scan-copy";

/**
 * /platform/twin — SpineWorkspace Product Website Content Master (Refined,
 * 22 Oct 2026), section 06. Copy verbatim. One H1 per page (section 26.H).
 */
const hero = ROUTE_HERO["/platform/twin"];

const QUESTIONS = [
  "What has changed in this account since the last review?",
  "Which commitments are affected by this technical issue?",
  "What evidence supports this recommendation?",
  "What information is missing before we can decide?",
  "What follow-up would move the work forward?",
] as const;

const SECTIONS = [
  {
    id: "twin-proposal",
    title: "Move from an answer to a proposal",
    body: [
      "Use the context to prepare a summary, a draft communication, an investigation plan or a proposed action. Review the supporting evidence and important uncertainty before taking the next step.",
    ],
  },
  {
    id: "twin-delegation",
    title: "Keep delegation bounded",
    body: [
      "The Twin operates within its delegated scope. Another tool, model or agent does not grant it additional authority.",
    ],
  },
  {
    id: "twin-capabilities",
    title: "Use the capabilities your environment permits",
    body: [
      "Model and tool availability follows the supported host interfaces and provider permissions in your environment.",
    ],
  },
] as const;

export function TwinPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="twin-questions">
        <div className="ws-section-intro">
          <h2 id="twin-questions">Start with a question that matters</h2>
        </div>
        <ul className="ws-point-grid">
          {QUESTIONS.map((question) => (
            <li key={question}>
              <span className="ws-point-check">
                <Check size={15} />
              </span>
              <span>{question}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="twin-bounds">
        <div className="ws-section-intro">
          <h2 id="twin-bounds">What the Twin is allowed to do</h2>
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
        titleId="twin-final"
        title="Understand how actions are governed."
        actions={[
          { href: "/platform/runtime", label: "Explore Runtime" },
          { href: "/demo", label: "See a guided workflow", variant: "secondary" },
        ]}
      />

      <ClaimNote />
    </ProductFrame>
  );
}
