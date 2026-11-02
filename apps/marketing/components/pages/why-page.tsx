import { ArrowRight } from "lucide-react";
import Link from "@/components/marketing-link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

/**
 * /why — YC-aligned founder story (Grok positioning pack, Oct 2026).
 * The $8M renewal narrative is founder experience at Salesforce, not a
 * SpineWorkspace customer result. See MARKETING-CLAIM-VALIDATION-GATE.
 */

const hero = ROUTE_HERO["/why"];
const corporate = SITE_LINKS.corporate;

const FOUNDER_STORY = [
  "As a MuleSoft Customer Success Manager at Salesforce, I managed enterprise accounts. Keeping an account healthy meant tracking goals, API work, usage, support tickets, production health, and a success plan — maintained in Excel and rebuilt weekly for leadership.",
  "One $8 million renewal was already red when it was handed to me. There was no reliable history of what had happened since the product was bought. The pressure was to show value quickly, but there was no shared record of decisions, blockers, or outcomes anyone could trust.",
  "I connected Slack, email, the MuleSoft connector, and multiple Salesforce connectors (including Org 62 and Accounts) through Gemini and NotebookLM to reconstruct the context. Even with those authorized connections, the story still did not stay together — data could be pulled, but decisions and outcomes were not governed in one place.",
  "Identifying that the customer had not started meaningful usage let me take the measures that saved the renewal. The lasting lesson was not missing connectors. It was that continuous, governed shared context was missing — and that is what SpineWorkspace is built to provide.",
] as const;

export function WhyPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section relative border-t border-[var(--iw-border-accent)] bg-white py-16 sm:py-20" aria-labelledby="why-experience">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="why-experience" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              The experience behind the idea
            </h2>
          </div>
          <div className="max-w-3xl space-y-6">
            {FOUNDER_STORY.map((paragraph) => (
              <p key={paragraph.slice(0, 48)} className="ws-prose text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
                {paragraph}
              </p>
            ))}
          </div>
          <div className="ws-cta-row mt-10 flex flex-wrap items-center gap-4">
            <Link className="ws-btn ws-btn-primary inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[var(--iw-primary)] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--iw-primary-hover)]" href="/how-it-works">
              See how the workspace works <ArrowRight size={16} />
            </Link>
            <a className="ws-btn ws-btn-secondary inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-sm font-semibold text-[var(--iw-text-primary)] shadow-2xs transition hover:bg-[var(--iw-ice)]" href={`${corporate}/company`}>
              Read the full founder story
            </a>
          </div>
          <p className="ws-home-note mt-8 border-l-2 border-[var(--iw-primary)] pl-4 text-sm font-medium text-[var(--iw-text-muted)]">
            The $8 million renewal account narrative describes the founder&apos;s experience at
            Salesforce and while building early tooling. It is not a SpineWorkspace customer result.
          </p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[var(--iw-border-accent)] bg-[var(--iw-ice)] py-16 sm:py-20" aria-labelledby="why-company">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-6 max-w-3xl">
            <h2 id="why-company" className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--iw-text-primary)]">
              Built by Spine InnovTech
            </h2>
          </div>
          <p className="ws-prose max-w-3xl text-base sm:text-lg leading-relaxed text-[var(--iw-text-secondary)]">
            Spine InnovTech develops the foundation behind SpineWorkspace. Visit the corporate site for
            the company story and the engineering philosophy that guides the work.
          </p>
          <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-4">
            <a className="ws-btn ws-btn-secondary inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[var(--iw-border-accent)] bg-white px-6 text-sm font-semibold text-[var(--iw-text-primary)] shadow-2xs transition hover:bg-[var(--iw-ice)]" href={corporate}>
              Meet Spine InnovTech <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
