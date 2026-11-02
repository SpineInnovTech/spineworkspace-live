import { LogIn, Network, PanelsTopLeft, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { ProductFrame } from "@/components/product-frame";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { MarketingClose } from "@/components/marketing/visual-sections";
import { BentoCard, BentoGrid } from "@/components/ui/bento-grid";

const STEPS = [
  {
    title: "Create your workspace",
    body: "Start from your solution page. Sign in or sign up with your team.",
    Icon: LogIn,
  },
  {
    title: "Connect your host",
    body: "Use an authorized connection you already have, or connect your first host.",
    Icon: Network,
  },
  {
    title: "Start with useful context",
    body: "Your first records open in the workbench while the rest sync in the background.",
    Icon: PanelsTopLeft,
  },
  {
    title: "Move work forward",
    body: "Review your Twin’s next step, authorize the action and follow its result.",
    Icon: ShieldCheck,
  },
];
export function HowItWorksPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="How it works"
        headline="From sign-in to your next step."
        subhead="Your tools, context and team come together in one workspace."
        primaryCta={{ label: "Get started", href: "/get-started" }}
        secondaryCta={{ label: "Explore solutions", href: "/solutions" }}
      />
      <section className="px-5 pb-16 sm:px-8" aria-label="Getting started">
        <div className="mx-auto max-w-[1180px]">
          <BentoGrid className="lg:grid-cols-4">
            {STEPS.map(({ title, body, Icon }) => (
              <BentoCard
                key={title}
                name={title}
                description={body}
                Icon={Icon}
                className="min-h-48"
              />
            ))}
          </BentoGrid>
          <div className="mt-10 overflow-hidden rounded-2xl border border-[var(--iw-border)] shadow-sm">
            <HomeHeroPreview />
          </div>
        </div>
      </section>
      <MarketingClose />
    </ProductFrame>
  );
}
