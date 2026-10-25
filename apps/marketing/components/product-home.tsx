import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { HomeHeroBackdrop } from "@/components/home/home-hero-backdrop";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import { MarketingCtaLink } from "@/components/marketing-cta";
import { ClaimNote } from "@/components/product-sections";
import { MagicCard } from "@/components/ui/magic-card";
import { launchSolutionById, launchSolutionOrigin } from "@/lib/launch-solutions";
import { MARKETING_HOME } from "@/lib/marketing-home-content";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";

/**
 * Homepage — YC one-pager structure on the web:
 * claim → problem → what we make → differentiation → loop → initial workflows → CTA.
 */

const HERO = MARKETING_POSITIONING.hero;
const HOME = MARKETING_HOME;

const accountDoor = `${launchSolutionOrigin(launchSolutionById("account-success"))}/`;
const technicalDoor = `${launchSolutionOrigin(launchSolutionById("technical-account-success"))}/`;

export function ProductHome() {
  return (
    <>
      <section className="ws-home-hero ws-home-hero-magic" aria-labelledby="home-title">
        <HomeHeroBackdrop />
        <div className="ws-home-hero-copy">
          <h1 id="home-title" className="ws-home-title">
            {HERO.headline} <em>{HERO.accent}</em>
          </h1>
          <p className="ws-home-lead">{HERO.lead}</p>
          <p className="ws-home-supporting">{HERO.supporting}</p>
          <div className="ws-cta-row">
            <MarketingCtaLink href="/get-started">Get started</MarketingCtaLink>
            <MarketingCtaLink href="/how-it-works" variant="secondary" showArrow={false}>
              See how it works
            </MarketingCtaLink>
          </div>
        </div>
        <div className="ws-home-hero-visual">
          <HomeHeroPreview />
          <p className="ws-illustrative-label">Illustrative view</p>
        </div>
      </section>

      <HomeMarquee />

      <section className="ws-home-section" aria-labelledby="home-problem">
        <div className="ws-section-intro">
          <h2 id="home-problem">{HOME.problem.title}</h2>
        </div>
        <p className="ws-prose">{HOME.problem.body}</p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="home-what">
        <div className="ws-section-intro">
          <h2 id="home-what">{HOME.whatWeMake.title}</h2>
          <p className="ws-section-lead">{HOME.whatWeMake.lead}</p>
        </div>
        <ul className="ws-card-grid ws-card-grid-magic">
          {HOME.whatWeMake.layers.map((layer) => (
            <li key={layer.name}>
              <MagicCard as="article" className="h-full" innerClassName="gap-2 p-6 text-left">
                <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{layer.name}</h3>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{layer.body}</p>
                <Link className="ws-story-link mt-1 inline-flex text-sm" href={layer.href}>
                  Explore {layer.name} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </MagicCard>
            </li>
          ))}
        </ul>
        <p className="ws-home-principle">{HOME.whatWeMake.principle}</p>
      </section>

      <section className="ws-home-section" aria-labelledby="home-different">
        <div className="ws-section-intro">
          <h2 id="home-different">{HOME.different.title}</h2>
        </div>
        <ul className="ws-different-list">
          {HOME.different.negations.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="ws-prose">{HOME.different.closing}</p>
      </section>

      <section className="ws-home-section ws-home-section-soft" aria-labelledby="home-loop">
        <div className="ws-section-intro ws-section-intro-center">
          <h2 id="home-loop">{HOME.loop.title}</h2>
        </div>
        <ol className="ws-feature-grid ws-feature-grid-steps ws-feature-grid-magic">
          {HOME.loop.steps.map((step, index) => (
            <li key={step.title}>
              <MagicCard as="div" className="h-full" innerClassName="gap-2 p-5 text-left">
                <div className="ws-feature-card-head">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="!m-0">{step.title}</h3>
                </div>
                <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{step.body}</p>
              </MagicCard>
            </li>
          ))}
        </ol>
      </section>

      <section className="ws-home-section" aria-labelledby="doors-title">
        <div className="ws-section-intro ws-section-intro-center">
          <h2 id="doors-title">{HOME.workflows.title}</h2>
          <p className="ws-section-lead">{HOME.workflows.subtitle}</p>
        </div>
        <div className="ws-card-grid ws-card-grid-magic">
          <MagicCard as="article" className="h-full" innerClassName="gap-3 p-6 text-left">
            <h3 className="m-0 text-lg font-semibold text-[#082B5E]">Account Success</h3>
            <p className="m-0 text-sm leading-relaxed text-[#4E607A]">
              Goals, relationships, support history, and commitments in one account story.
            </p>
            <a className="ws-story-link mt-1 inline-flex" href={accountDoor}>
              Open Account Success <ArrowRight size={15} aria-hidden="true" />
            </a>
          </MagicCard>
          <MagicCard as="article" className="h-full" innerClassName="gap-3 p-6 text-left">
            <h3 className="m-0 text-lg font-semibold text-[#082B5E]">Technical Account Success</h3>
            <p className="m-0 text-sm leading-relaxed text-[#4E607A]">
              Incidents and engineering follow-through, tied to the customer outcome.
            </p>
            <a className="ws-story-link mt-1 inline-flex" href={technicalDoor}>
              Open Technical Account Success <ArrowRight size={15} aria-hidden="true" />
            </a>
          </MagicCard>
        </div>
      </section>

      <section className="ws-final-cta" aria-labelledby="closing-title">
        <div>
          <h2 id="closing-title">{HOME.closing.title}</h2>
          <p>{HOME.closing.body}</p>
        </div>
        <div className="ws-cta-row">
          <MarketingCtaLink href="/get-started">Get started</MarketingCtaLink>
          <MarketingCtaLink href="/demo" variant="secondary" showArrow={false}>
            Walk through an example
          </MarketingCtaLink>
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
