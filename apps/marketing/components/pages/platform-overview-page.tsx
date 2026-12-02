import Link from "@/components/marketing-link";
import {
  ArrowRight,
  Layers,
  LayoutDashboard,
  Network,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";
import { ProductFrame } from "@/components/product-frame";
import { PageHero } from "@/components/page-hero";
import { ContextVisual } from "@/components/marketing/context-visual";
import { MarketingClose, SectionIntro } from "@/components/marketing/visual-sections";
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";
import { ClaimNote } from "@/components/product-sections";
import { PLATFORM_APP_LINKS } from "@/lib/platform-app-links";

const LAYERS = [
  {
    name: "Fabric",
    description: "Connect permitted records into shared business context.",
    href: "/platform/fabric",
    Icon: Layers,
  },
  {
    name: "Workbench",
    description: "Bring the right evidence and next steps into view.",
    href: "/platform/workbench",
    Icon: LayoutDashboard,
  },
  {
    name: "Twin",
    description: "Prepare summaries and proposals for people to review.",
    href: "/platform/twin",
    Icon: Sparkles,
  },
  {
    name: "Human review",
    description: "Keep consequential decisions with the responsible person.",
    href: "/security",
    Icon: ShieldCheck,
  },
  {
    name: "Runtime",
    description: "Enforce authority and verify what actually happened.",
    href: "/platform/runtime",
    Icon: Workflow,
  },
  {
    name: "Spine Network",
    description: "Carry permitted context between compatible environments.",
    href: "/platform/spine-network",
    Icon: Network,
  },
];

export function PlatformOverviewPage() {
  return (
    <ProductFrame>
      <PageHero
        badge="The platform"
        headline="One connected foundation."
        subhead="Context, people and AI working together—with clear authority at every step."
        primaryCta={{ label: "Explore the platform", href: "#platform-components" }}
        secondaryCta={{ label: "See how it works", href: "/how-it-works" }}
        art={
          <div className="grid items-center gap-4 p-6 sm:p-10 md:grid-cols-[1fr_1.4fr]">
            <div className="text-left">
              <span className="text-xs font-medium text-[#006fe8]">
                From your tools to the next step
              </span>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#21374f]">
                Context connects the work.
              </h2>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Source records", "Shared context", "Human review"].map((x) => (
                  <span
                    key={x}
                    className="rounded-full border border-[#e1e8f1] px-3 py-1.5 text-xs text-[#5e6e83]"
                  >
                    {x}
                  </span>
                ))}
              </div>
              <p className="mt-5 text-[11px] text-[#63748a]">Architecture illustration</p>
            </div>
            <ContextVisual />
          </div>
        }
      />
      <section id="platform-components" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro eyebrow="A place for every part" title="Designed to work together." />
          <BentoGrid>
            {LAYERS.map(({ name, description, href, Icon }) => (
              <BentoCard
                key={name}
                name={name}
                description={description}
                href={href}
                cta={`Explore ${name}`}
                Icon={Icon}
                className="!border-[#e0e8f1] !shadow-none"
              />
            ))}
          </BentoGrid>
          <Link
            href="/security"
            className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm text-[#006fe8]"
          >
            <ShieldCheck size={16} />
            Explore security and access
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>
      <section id="platform-apps" className="scroll-mt-24 px-5 py-16 sm:px-8 sm:py-24">
        <div className="mx-auto max-w-[1180px]">
          <SectionIntro eyebrow="Start here" title="Open the platform apps" />
          <BentoGrid>
            {PLATFORM_APP_LINKS.map((app) => (
              <BentoCard
                key={app.id}
                name={app.name}
                description={app.summary}
                href={app.href ?? undefined}
                cta={app.href ? `Open ${app.name}` : undefined}
                className="!border-[#e0e8f1] !shadow-none"
              >
                {app.status === "coming" ? (
                  <span className="inline-flex items-center rounded-full border border-[#D5E5F5] bg-[#F7FAFD] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#5E738B]">
                    Coming soon
                  </span>
                ) : null}
              </BentoCard>
            ))}
          </BentoGrid>
        </div>
      </section>
      <MarketingClose title="Start with the work. Build on one foundation." />
      <ClaimNote />
    </ProductFrame>
  );
}
