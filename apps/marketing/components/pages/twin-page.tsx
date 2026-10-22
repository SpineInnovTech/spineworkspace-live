import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";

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

      {SECTIONS.map((section, index) => (
        <section
          className={`ws-home-section ${index % 2 === 0 ? "ws-home-section-soft" : ""}`}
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

      <section className="ws-final-cta ws-page-final-cta" aria-labelledby="twin-final">
        <div>
          <p className="ws-eyebrow">GOVERNED FOLLOW-THROUGH</p>
          <h2 id="twin-final">Understand how actions are governed.</h2>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/platform/runtime">
            Explore Runtime <ArrowRight size={16} />
          </Link>
          <Link className="ws-btn ws-btn-secondary" href="/demo">
            See a guided workflow
          </Link>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
