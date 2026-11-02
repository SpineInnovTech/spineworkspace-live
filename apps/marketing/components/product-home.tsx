import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import { PageHero } from "@/components/page-hero";
import {
  FeatureBento,
  MarketingClose,
  SolutionLinks,
} from "@/components/marketing/visual-sections";
import { ClaimNote } from "@/components/product-sections";

export function ProductHome() {
  return (
    <>
      <PageHero
        badge="One workspace for people and AI"
        headline={
          <>
            <span className="block">Humans govern the business.</span>
            <span className="block text-[var(--iw-primary)]">AI helps the work.</span>
          </>
        }
        subhead="Your tools keep the record. Your Twin prepares the next step. You decide."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "See how it works", href: "/how-it-works" }}
        art={<HomeHeroPreview />}
      />
      <HomeMarquee />
      <FeatureBento />
      <SolutionLinks />
      <MarketingClose />
      <ClaimNote />
    </>
  );
}
