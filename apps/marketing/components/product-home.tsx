import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { HomeHeroBackdrop } from "@/components/home/home-hero-backdrop";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import { MarketingCtaLink } from "@/components/marketing-cta";
import { ClaimNote } from "@/components/product-sections";
import { BorderBeam } from "@/components/ui/border-beam";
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
      <section className="ws-home-hero ws-home-hero-magic relative flex min-h-[560px] flex-col justify-center overflow-x-clip border-b border-[#D6E8F8] bg-gradient-to-b from-[#EBF7FF] via-[#F4FAFF] to-white pt-[104px] pb-14 sm:pb-16 lg:min-h-[600px] lg:pt-[120px] lg:pb-20" aria-labelledby="home-title">
        <HomeHeroBackdrop />
        <div className="relative mx-auto w-full max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
            <div className="ws-home-hero-copy flex flex-col text-left">
              <h1 id="home-title" className="ws-home-title text-[length:min(clamp(2.5rem,4.5vw,3.75rem),var(--marketing-title-size))] font-bold leading-[1.08] tracking-[-0.035em] text-[#032D60] [&_em]:text-[#006FE8] [&_em]:not-italic">
                {HERO.headline} <em>{HERO.accent}</em>
              </h1>
              <p className="ws-home-lead mt-6 text-[18px] sm:text-[20px] font-medium leading-[1.6] text-[#3A506B]">{HERO.lead}</p>
              <p className="ws-home-supporting mt-4 text-[15px] sm:text-[16px] leading-[1.7] text-[#4E607A]">{HERO.supporting}</p>
              <div className="ws-cta-row mt-8 flex flex-wrap items-center gap-4">
                <MarketingCtaLink href="/get-started">Get started</MarketingCtaLink>
                <MarketingCtaLink href="/how-it-works" variant="secondary" showArrow={false}>
                  See how it works
                </MarketingCtaLink>
              </div>
            </div>
            <div className="ws-home-hero-visual relative min-w-0 max-w-full">
              <HomeHeroPreview />
              <p className="ws-illustrative-label mt-2 text-center text-xs text-[#526479]">Illustrative view</p>
            </div>
          </div>
        </div>
      </section>

      <HomeMarquee />

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="home-problem">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="home-problem" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">{HOME.problem.title}</h2>
          </div>
          <p className="ws-prose max-w-4xl text-base sm:text-lg leading-relaxed text-[#3A506B]">{HOME.problem.body}</p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="home-what">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-10 max-w-3xl">
            <h2 id="home-what" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">{HOME.whatWeMake.title}</h2>
            <p className="ws-section-lead mt-3 text-base sm:text-lg text-[#4E607A]">{HOME.whatWeMake.lead}</p>
          </div>
          <ul className="ws-card-grid ws-card-grid-magic grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {HOME.whatWeMake.layers.map((layer) => (
              <li key={layer.name}>
                <MagicCard as="article" className="h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
                  <h3 className="m-0 text-lg font-semibold text-[#082B5E]">{layer.name}</h3>
                  <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{layer.body}</p>
                  <Link className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006FE8] hover:text-[#0055B8]" href={layer.href}>
                    Explore {layer.name} <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </MagicCard>
              </li>
            ))}
          </ul>
          <p className="ws-home-principle mt-8 border-l-2 border-[#006FE8] pl-4 text-sm font-medium text-[#526479]">{HOME.whatWeMake.principle}</p>
        </div>
      </section>

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="home-different">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro mb-8 max-w-3xl">
            <h2 id="home-different" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">{HOME.different.title}</h2>
          </div>
          <ul className="ws-different-list mb-8 space-y-3 max-w-3xl">
            {HOME.different.negations.map((line) => (
              <li key={line} className="flex items-start gap-3 text-base text-[#3A506B]">
                <span className="mt-1.5 h-2 w-2 rounded-full bg-[#006FE8] shrink-0" aria-hidden="true" />
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <p className="ws-prose max-w-4xl text-base sm:text-lg leading-relaxed text-[#3A506B]">{HOME.different.closing}</p>
        </div>
      </section>

      <section className="ws-home-section ws-home-section-soft relative border-t border-[#D6E8F8] bg-[#F0F8FF] py-16 sm:py-20" aria-labelledby="home-loop">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro ws-section-intro-center text-center mx-auto mb-12 max-w-2xl">
            <h2 id="home-loop" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">{HOME.loop.title}</h2>
          </div>
          <ol className="ws-feature-grid ws-feature-grid-steps ws-feature-grid-magic grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {HOME.loop.steps.map((step, index) => (
              <li key={step.title}>
                <MagicCard as="div" className="h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-5 text-left">
                  <div className="ws-feature-card-head flex items-center justify-between border-b border-[#D6E8F8] pb-2">
                    <span className="font-mono text-xs font-bold text-[#006FE8]">{String(index + 1).padStart(2, "0")}</span>
                    <h3 className="!m-0 text-sm font-bold text-[#082B5E]">{step.title}</h3>
                  </div>
                  <p className="m-0 text-sm leading-relaxed text-[#4E607A]">{step.body}</p>
                </MagicCard>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="ws-home-section relative border-t border-[#D6E8F8] bg-white py-16 sm:py-20" aria-labelledby="doors-title">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="ws-section-intro ws-section-intro-center text-center mx-auto mb-10 max-w-2xl">
            <h2 id="doors-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-[#032D60]">{HOME.workflows.title}</h2>
            <p className="ws-section-lead mt-2 text-base text-[#4E607A]">{HOME.workflows.subtitle}</p>
          </div>
          <div className="ws-card-grid ws-card-grid-magic grid gap-6 sm:grid-cols-2">
            <MagicCard as="article" className="h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
              <h3 className="m-0 text-lg font-semibold text-[#082B5E]">Account Success</h3>
              <p className="m-0 text-sm leading-relaxed text-[#4E607A]">
                Goals, relationships, support history, and commitments in one account story.
              </p>
              <a className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006FE8] hover:text-[#0055B8]" href={accountDoor}>
                Open Account Success <ArrowRight size={15} aria-hidden="true" />
              </a>
            </MagicCard>
            <MagicCard as="article" className="h-full rounded-2xl border border-[#CBE5FA] bg-white shadow-xs" innerClassName="gap-3 p-6 text-left">
              <h3 className="m-0 text-lg font-semibold text-[#082B5E]">Technical Account Success</h3>
              <p className="m-0 text-sm leading-relaxed text-[#4E607A]">
                Incidents and engineering follow-through, tied to the customer outcome.
              </p>
              <a className="ws-story-link mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#006FE8] hover:text-[#0055B8]" href={technicalDoor}>
                Open Technical Account Success <ArrowRight size={15} aria-hidden="true" />
              </a>
            </MagicCard>
          </div>
        </div>
      </section>

      <section className="ws-final-cta relative overflow-hidden border-t border-[#D6E8F8] bg-[#EBF7FF] py-16 lg:py-20" aria-labelledby="closing-title">
        <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="relative grid items-center gap-8 overflow-hidden rounded-[24px] border border-[#CBE5FA] bg-white p-8 shadow-[0_20px_55px_rgba(0,111,232,0.08)] sm:p-10 lg:grid-cols-[1.4fr_.6fr]">
            <BorderBeam size={220} duration={13} colorFrom="#006FE8" colorTo="#38BDF8" />
            <div>
              <h2 id="closing-title" className="text-2xl sm:text-3xl font-semibold leading-tight tracking-tight text-[#082B5E]">{HOME.closing.title}</h2>
              <p className="mt-3 text-base leading-relaxed text-[#4E607A]">{HOME.closing.body}</p>
            </div>
            <div className="ws-cta-row flex flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-stretch">
              <MarketingCtaLink href="/get-started">Get started</MarketingCtaLink>
              <MarketingCtaLink href="/demo" variant="secondary" showArrow={false}>
                Walk through an example
              </MarketingCtaLink>
            </div>
          </div>
        </div>
      </section>

      <ClaimNote />
    </>
  );
}
