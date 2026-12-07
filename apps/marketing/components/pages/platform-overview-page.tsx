import Link from "@/components/marketing-link";
import {
  ArrowRight,
  Blocks,
  ChartNoAxesCombined,
  History,
  Layers,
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

const LAYERS = [
  {
    name: "Connectivity",
    description: "Connect supported business systems and AI environments through integrations, APIs and MCP.",
    href: "/platform/integration",
    Icon: Network,
  },
  {
    name: "Spine Fabric",
    description: "Connect permitted records into shared business context.",
    href: "/platform/spine-fabric",
    Icon: Layers,
  },
  {
    id: "business-intelligence",
    name: "Business Intelligence",
    description: "Connect objectives and metrics to source evidence so teams can explain their business signals.",
    href: "/solutions/business-intelligence",
    Icon: ChartNoAxesCombined,
  },
  {
    name: "Memory & Continuity",
    description: "Carry authorized decisions, working context and commitments across handoffs.",
    href: "/platform/memory-continuity",
    Icon: History,
  },
  {
    name: "AI Intelligence",
    description: "Ground Twin and supported AI hosts in business context and available capabilities.",
    href: "/platform/intelligence",
    Icon: Sparkles,
  },
  {
    id: "automation",
    name: "Automation & Orchestration",
    description: "Connect events, schedules and workflows to reusable operational capabilities.",
    href: "/solutions/business-automation",
    Icon: Workflow,
  },
  {
    name: "Governance & Trust",
    description: "Apply permissions and required approvals, and verify supported outcomes.",
    href: "/platform/governance",
    Icon: ShieldCheck,
  },
  {
    name: "Developer & Extensibility",
    description: "Build with platform APIs, SDKs, MCP and published capability contracts.",
    href: "/developers",
    Icon: Blocks,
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
          <SectionIntro eyebrow="Spine Platform capabilities" title="Designed to work together." />
          <BentoGrid>
            {LAYERS.map(({ id, name, description, href, Icon }) => (
              <BentoCard
                id={id}
                key={name}
                name={name}
                description={description}
                href={href}
                cta={`Explore ${name}`}
                Icon={Icon}
                className="scroll-mt-24 !border-[#e0e8f1] !shadow-none"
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
          <Link
            href="/platform/operations"
            className="mt-7 inline-flex min-h-11 items-center gap-2 text-sm text-primary sm:ml-6"
          >
            Explore Platform Operations
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>
      <MarketingClose title="Start with the work. Build on one foundation." />
      <ClaimNote />
    </ProductFrame>
  );
}
