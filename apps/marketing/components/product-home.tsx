import { PlatformFeatures } from "@spineworkspace/design-system";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import { PageHero } from "@/components/page-hero";
import {
  FeatureBento,
  MarketingClose,
  SolutionLinks,
} from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";
import { MARKETING_POSITIONING } from "@/lib/marketing-positioning";
import { CONNECTOR_MARKETPLACE_URL } from "@/lib/platform-app-links";

export function ProductHome() {
  const { platform } = MARKETING_POSITIONING;

  return (
    <>
      <PageHero
        badge="One workspace for people and AI"
        headline={
          <>
            <span className="block">Humans govern the business.</span>
            <span className="block text-[#006fe8]">AI helps the work.</span>
          </>
        }
        subhead="Your tools keep the record. Your Twin prepares the next step. You decide."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "See how it works", href: "/how-it-works" }}
        art={<HomeHeroPreview />}
      />

      <section
        aria-labelledby="platform-pillars"
        className="mx-auto w-full max-w-[1200px] px-6 py-16"
      >
        <h2
          id="platform-pillars"
          className="text-2xl font-semibold tracking-tight text-slate-900"
        >
          {platform.heading}
        </h2>
        <p className="mt-3 max-w-3xl text-base leading-relaxed text-slate-600">
          {platform.headline}
        </p>

        <dl className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {platform.pillars.map((pillar) => (
            <div key={pillar.term}>
              <dt className="text-sm font-semibold uppercase tracking-wide text-[#006fe8]">
                {pillar.term}
              </dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600">
                {pillar.body}
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-10 text-sm font-medium text-slate-500">
          {platform.loop.join(" → ")}
        </p>
        <p className="mt-6 text-base font-medium text-slate-900">
          {platform.closingLine}
        </p>
      </section>

      <HomeMarquee />
      <PlatformFeatures connectHref={CONNECTOR_MARKETPLACE_URL} />
      <FeatureBento />
      <SolutionLinks />
      <MarketingClose />
      <ClaimNote />
    </>
  );
}
