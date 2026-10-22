import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { ClaimNote } from "@/components/product-sections";
import { ROUTE_HERO } from "@/lib/route-content";
import { SITE_LINKS } from "@/lib/site-links";

/**
 * /why — SpineWorkspace Product Website Content Master (Refined, 22 Oct 2026),
 * section 21 (Why SpineWorkspace). Copy verbatim. One H1 per page (26.H).
 *
 * The $8 million story is founder experience supplied by the founder; it is
 * NOT a SpineWorkspace customer result (section 26.B). It appears only here and
 * is framed as the experience behind the product idea. Company depth lives on
 * the Spine InnovTech corporate site (section 26.I).
 */
const hero = ROUTE_HERO["/why"];
const corporate = SITE_LINKS.corporate;

export function WhyPage() {
  return (
    <ProductFrame>
      <PageHero hero={hero} />

      <section className="ws-home-section" aria-labelledby="why-experience">
        <div className="ws-section-intro">
          <p className="ws-eyebrow">THE EXPERIENCE BEHIND THE IDEA</p>
          <h2 id="why-experience">The experience behind the idea</h2>
        </div>
        <div className="ws-prose-stack">
          <p>
            In our founder&rsquo;s earlier account work, an $8 million renewal was already red, with
            no reliable history. Connecting authorized surfaces revealed the real problem. The
            account was saved. The lasting gap was continuous, governed shared context.
          </p>
          <p>
            That experience shaped a simple product direction: keep the business story, the human
            decision and the outcome together while existing tools retain their records.
          </p>
        </div>
        <div className="ws-cta-row">
          <Link className="ws-btn ws-btn-primary" href="/how-it-works">
            See how the workspace works <ArrowRight size={16} />
          </Link>
          <a className="ws-btn ws-btn-secondary" href={`${corporate}/company`}>
            Read the full founder story
          </a>
        </div>
        <p className="ws-home-note">
          The $8 million account is founder experience supplied by the founder. It is not a
          SpineWorkspace customer result.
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
