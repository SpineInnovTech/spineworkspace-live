import { ArrowRight } from "lucide-react";
import Link from "next/link";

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

      <section className="ws-home-section" aria-labelledby="why-experience">
        <div className="ws-section-intro">
          <h2 id="why-experience">The experience behind the idea</h2>
        </div>
        {FOUNDER_STORY.map((paragraph) => (
          <p key={paragraph.slice(0, 48)} className="ws-prose">
            {paragraph}
          </p>
        ))}
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/how-it-works">
            See how the workspace works <ArrowRight size={16} />
          </Link>
          <a className="ws-btn ws-btn-secondary" href={`${corporate}/company`}>
            Read the full founder story
          </a>
        </div>
        <p className="ws-home-note">
          The $8 million renewal account narrative describes the founder&apos;s experience at
          Salesforce and while building early tooling. It is not a SpineWorkspace customer result.
        </p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="why-company">
        <div className="ws-section-intro">
          <h2 id="why-company">Built by Spine InnovTech</h2>
        </div>
        <p className="ws-prose">
          Spine InnovTech develops the foundation behind SpineWorkspace. Visit the corporate site for
          the company story and the engineering philosophy that guides the work.
        </p>
        <div className="ws-cta-row">
          <a className="ws-btn ws-btn-secondary" href={corporate}>
            Meet Spine InnovTech <ArrowRight size={16} />
          </a>
        </div>
      </section>

      <ClaimNote />
    </ProductFrame>
  );
}
