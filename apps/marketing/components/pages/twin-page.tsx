import { ReviewVisual } from "@/components/marketing/context-visual";
import { Check } from "lucide-react";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote, PageFinalCta } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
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
      <PageHero hero={hero} work={<ReviewVisual />} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="twin-questions">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="twin-questions" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Start with a question that matters
            </h2>
          </div>
          <ul className="ws-point-grid grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUESTIONS.map((question) => (
              <li
                key={question}
                className="flex items-start gap-3 rounded-xl border border-[var(--iw-border-accent)] bg-[var(--iw-ice)] p-4 text-[14px] leading-relaxed text-[var(--iw-text-primary)]"
              >
                <span className="ws-point-check flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--iw-ice)] text-[var(--iw-primary)]">
                  <Check size={14} />
                </span>
                <span>{question}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-16 sm:py-20" aria-labelledby="twin-bounds">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="twin-bounds" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              What the Twin is allowed to do
            </h2>
          </div>
          <div className="ws-card-grid grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((section) => (
              <MagicCard
                as="article"
                className="ws-content-card h-full rounded-2xl border border-[var(--iw-border-accent)] bg-white shadow-xs"
                innerClassName="gap-3 p-6 text-left"
                key={section.id}
              >
                <h3 id={section.id} className="m-0 text-lg font-semibold text-[var(--iw-text-primary)]">{section.title}</h3>
                <p className="m-0 text-sm leading-relaxed text-[var(--iw-text-secondary)]">{lead(section.body[0] ?? "")}</p>
              </MagicCard>
            ))}
          </div>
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
