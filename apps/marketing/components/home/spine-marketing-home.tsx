import type { LucideIcon } from "lucide-react";
import {
  AppWindow,
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Blocks,
  BookOpenCheck,
  Bot,
  Boxes,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  CloudCog,
  Code2,
  Compass,
  Database,
  FileText,
  Fingerprint,
  GitBranch,
  Handshake,
  Headphones,
  Layers3,
  LockKeyhole,
  Mail,
  Megaphone,
  MessageSquare,
  Network,
  PanelsTopLeft,
  PanelTop,
  ReceiptText,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PlatformBadge,
  TwinApprovalCard,
  TwinContextAssembly,
  TwinProposalCard,
  TwinVerificationReceipt,
} from "@spineworkspace/design-system";
import {
  SOLUTION_COMPOSITIONS,
  type SolutionCompositionId,
} from "@spineworkspace/workbench-config";

import { BentoCard, BentoGrid } from "@/components/glass/bento-grid";
import { GlassPanel, GlassReadableWell } from "@/components/glass/liquid-glass";
import { AccountHistorySection } from "@/components/home/account-history";
import { ContextDiagram } from "@/components/home/context-diagram";
import { GovernedWalkthrough } from "@/components/home/governed-walkthrough";
import { HomeHeroPreview } from "@/components/home/home-hero-preview";
import { HomeMarquee } from "@/components/home/home-marquee";
import { InteractiveWorkbenchConcept } from "@/components/home/interactive-workbench-concept";
import Link from "@/components/marketing-link";
import { SectionHeader } from "@/components/marketing/section";
import { SOLUTION_COMPOSITION_PATHS } from "@/lib/solution-composition-paths";

// The seven customer-facing compositions come from the shared manifest (ADR-2026-11-16-06).
const compositionIcons: Record<SolutionCompositionId, LucideIcon> = {
  executive: Compass,
  sales: BriefcaseBusiness,
  success: Handshake,
  product: Code2,
  finance: ReceiptText,
  operations: Workflow,
  marketing: Megaphone,
};

const trust = [
  ["Tenant and workspace isolation", Fingerprint],
  ["Role-aware authorization", LockKeyhole],
  ["Human approval boundaries", ShieldCheck],
  ["Provenance and lineage", GitBranch],
  ["Auditable actions", ReceiptText],
  ["Verified execution", CheckCircle2],
  ["Revocable access", RefreshCw],
  ["Data ownership", Database],
] as const;

// Founder-approved answer, implemented from the approved Figma Make design (ADR-2026-11-16-06).
const twinOnItsOwn =
  "Twin can gather permitted information, summarize what changed, and draft a follow-up. When a proposed action requires approval, the designated person reviews it before execution. Where the connected tool supports verification, Spine checks the result so your team can distinguish a proposed change from a completed one.";

const integrationCategories = [
  ["CRM", BriefcaseBusiness, "Available"],
  ["Productivity", CalendarDays, "Available"],
  ["Communications", MessageSquare, "Available"],
  ["Engineering", Code2, "Available"],
  ["Customer Success", Handshake, "Available"],
  ["Finance", ReceiptText, "Planned"],
  ["AI Hosts", Bot, "Available"],
  ["MCP", CloudCog, "Available"],
  ["Business Applications", Blocks, "Planned"],
] as const;

const platformLayers = [
  {
    index: "06",
    title: "Experiences",
    body: "Human Workbench · Twin · customer-owned applications",
    icon: PanelTop,
    href: "/platform/workbench",
  },
  {
    index: "05",
    title: "Governance and verified execution",
    body: "Policy · approvals · evidence · reconciliation",
    icon: ShieldCheck,
    href: "/platform/runtime",
  },
  {
    index: "04",
    title: "Context and continuity",
    body: "Spine Fabric · Business Context · Agentic Memory",
    icon: Network,
    href: "/platform/fabric",
  },
  {
    index: "03",
    title: "Control plane",
    body: "Gateway · Capability Fabric · Configuration Manager",
    icon: Route,
    href: "/platform",
  },
  {
    index: "02",
    title: "Capabilities",
    body: "Connectors · plugins · Spine Network MCP · tools",
    icon: Boxes,
    href: "/platform/spine-network",
  },
  {
    index: "01",
    title: "Your ecosystem",
    body: "Business applications · data systems · AI hosts",
    icon: Layers3,
    href: "/connections",
  },
] as const;

const faqs = [
  {
    question: "Does SpineWorkspace replace our existing systems of record?",
    answer:
      "No. CRM, support, finance, documents, and engineering tools stay authoritative. SpineWorkspace connects authorized entities, relationships, events, and evidence so humans and AI work from one governed view.",
  },
  {
    question: "How are the Human Workbench and Spine Intelligence Platform separated?",
    answer:
      "The Human Workbench is the everyday operational environment for domain views, Application Mode, Canvas Mode, and Twin collaboration. Identity, canonical context, connector lifecycle, and execution governance live in the shared headless Platform.",
  },
  {
    question: "Do we need SpineWorkspace to use the Spine Intelligence Platform?",
    answer:
      "No. Organizations can consume the Spine Intelligence Platform on its own through APIs, supported MCP interfaces and their own authorized applications. SpineWorkspace is the first-party product built on the same Platform.",
  },
  {
    question: "Can AI execute actions in connected providers without human approval?",
    answer:
      "Consequential actions follow explicit policy evaluation and human approval boundaries before dispatch, followed by provider readback and outcome reconciliation.",
  },
  {
    question: "Can we bring our own AI hosts or custom frontends?",
    answer:
      "Supported AI hosts and custom frontends consume the same governed context and capabilities through explicit contracts rather than duplicating identity, connectors, or policy.",
  },
] as const;

function SectionShell({
  id,
  label,
  headline,
  body,
  children,
  tone = "glass",
}: {
  id: string;
  label?: string;
  headline: string;
  body?: string;
  children: React.ReactNode;
  tone?: "glass" | "white" | "dark";
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 border-t py-20 sm:py-24 ${
        tone === "dark"
          ? "border-navy bg-navy text-white"
          : tone === "white"
            ? "border-border bg-white/80"
            : "border-border bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
        <div className={tone === "dark" ? "[&_h2]:!text-white [&_h2~p]:!text-white/75" : undefined}>
          <SectionHeader label={label} headline={headline} body={body} />
        </div>
        {children}
      </div>
    </section>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="inline-flex size-11 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-link">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

function MarketingHero() {
  return (
    <section className="ws-page-hero relative flex min-h-[88vh] flex-col justify-between overflow-hidden border-b border-border px-5 pb-12 pt-12 sm:px-8 sm:pb-16 sm:pt-16">
      <div className="mx-auto grid w-full max-w-[1280px] flex-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="min-w-0 lg:col-span-6">
          <div className="ws-page-hero-copy">
            <Badge tone="primary" className="mb-6">
              The shared workspace for humans and AI
            </Badge>
            <h1 className="text-balance text-[clamp(2.35rem,5vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-foreground">
              One shared workspace for humans and AI.
            </h1>
            <p className="mt-6 max-w-xl text-pretty text-lg font-medium leading-relaxed text-muted-foreground sm:text-xl">
              SpineWorkspace connects business context, applications, work and AI in one governed
              experience. Your tools keep the record. Twin prepares actionable proposals. People
              remain in control.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Button asChild size="lg" className="h-13 rounded-xl px-6 text-sm font-semibold">
                <Link href="/get-started">
                  Get Started <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="glass-surface-1 h-13 rounded-xl border-border bg-readable px-6 text-sm font-semibold text-foreground hover:bg-primary/5"
              >
                <Link href="/how-it-works">See how it works</Link>
              </Button>
              <Link
                href="/platform"
                className="inline-flex min-h-11 items-center gap-1.5 px-2 text-sm font-semibold text-link hover:underline"
              >
                Explore the Platform <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-10 grid gap-4 border-t border-border pt-6 sm:grid-cols-3">
            {[
              ["Your systems stay authoritative.", "CRM, support, finance, contracts and more."],
              ["Humans stay in control.", "Review, decide and approve consequential work."],
              ["Context stays with the work.", "Move from insight to action across every handoff."],
            ].map(([title, detail]) => (
              <div key={title} className="glass-readable-well rounded-xl p-3.5">
                <p className="text-xs font-semibold text-foreground">{title}</p>
                <p className="mt-1 text-xs font-medium leading-relaxed text-muted-foreground">
                  {detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <GlassPanel surface={2} className="p-4 sm:p-6">
            <ContextDiagram />
            <p className="mt-4 text-center font-mono text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Illustrative workspace · conceptual architecture — no live data
            </p>
          </GlassPanel>
        </div>
      </div>

      <div className="mx-auto mt-10 flex w-full max-w-[1280px] items-center justify-between border-t border-border pt-5">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Context you own · AI you rent · Approval in between
        </p>
        <Link
          href="#account-history"
          className="inline-flex items-center gap-2 text-xs font-semibold text-link hover:underline"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function ProblemFlow() {
  const sources = [
    ["CRM", BriefcaseBusiness],
    ["Email", Mail],
    ["Calendar", CalendarDays],
    ["Documents", FileText],
    ["Support", Headphones],
    ["Engineering", Code2],
    ["Business apps", AppWindow],
    ["AI assistants", Bot],
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.88fr_1.12fr]">
      <GlassPanel className="p-6">
        <Badge tone="danger" className="w-fit">
          Before
        </Badge>
        <h3 className="mt-4 text-xl font-semibold text-foreground">
          Every tool carries a fragment
        </h3>
        <GlassReadableWell className="mt-3 p-3.5 text-sm font-medium leading-relaxed text-muted-foreground">
          Decisions stall while people and AI repeatedly gather context that is already somewhere in
          the business.
        </GlassReadableWell>
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {sources.map(([name, Icon]) => (
            <div
              key={name}
              className="glass-readable-well flex min-h-22 flex-col items-center justify-center gap-2 rounded-xl border-dashed p-3 text-center"
            >
              <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
              <span className="text-xs font-semibold text-foreground">{name}</span>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel surface={2} className="border-primary/25 p-6">
        <Badge tone="success" className="w-fit">
          With SpineWorkspace
        </Badge>
        <h3 className="mt-4 text-xl font-semibold text-foreground">Context meets at the work</h3>
        <GlassReadableWell className="mt-3 p-3.5 text-sm font-medium leading-relaxed text-muted-foreground">
          Authorized sources contribute to governed business context that people and AI can inspect
          and act on without replacing systems of record.
        </GlassReadableWell>

        <div className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto_1.25fr_auto_1fr]">
          <div className="space-y-2">
            {["Source systems", "Business apps", "Human decisions"].map((item) => (
              <div
                key={item}
                className="glass-readable-well rounded-lg px-3 py-2.5 text-center text-xs font-semibold text-foreground"
              >
                {item}
              </div>
            ))}
          </div>
          <ArrowRight className="mx-auto hidden size-5 text-link sm:block" aria-hidden="true" />
          <div className="glass-readable-well rounded-2xl border-primary/30 p-5 text-center">
            <div className="mx-auto grid size-12 grid-cols-2 gap-1 rounded-xl border border-primary/20 bg-primary/10 p-2">
              {[0, 1, 2, 3].map((item) => (
                <span key={item} className="rounded-xs bg-primary" />
              ))}
            </div>
            <p className="mt-3 text-sm font-semibold text-foreground">Shared business context</p>
            <p className="mt-1 text-xs font-medium leading-5 text-muted-foreground">
              Entities · relationships · evidence · policy
            </p>
          </div>
          <ArrowRight className="mx-auto hidden size-5 text-link sm:block" aria-hidden="true" />
          <div className="space-y-2">
            {["People + Twin", "Governed execution", "Verified outcomes"].map((item, index) => (
              <div
                key={item}
                className={`rounded-lg border px-3 py-2.5 text-center text-xs font-semibold ${
                  index === 1
                    ? "border-primary bg-primary text-primary-foreground"
                    : "glass-readable-well text-foreground"
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}

export function SpineMarketingHome() {
  return (
    <>
      <MarketingHero />
      <AccountHistorySection />
      <HomeMarquee />

      <div className="border-b border-border bg-white/75 py-14 sm:py-18">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12">
          <div className="overflow-hidden rounded-2xl border border-border bg-white">
            <HomeHeroPreview />
          </div>
        </div>
      </div>

      <SectionShell
        id="problem"
        label="The context gap"
        headline="Your business is connected. Its context isn’t."
        body="Connecting applications moves data. It does not automatically create shared business understanding, durable decisions or governed authority."
      >
        <ProblemFlow />
      </SectionShell>

      <SectionShell
        id="foundations"
        label="Three foundations · Bento overview"
        headline="Context you own. AI you rent. Approval in between."
        body="A durable business foundation stays independent from any one model, interface or provider."
        tone="white"
      >
        <BentoGrid pattern="feature">
          <BentoCard
            size="2x2"
            eyebrow="01 · Working environment"
            title="Human Workbench"
            description="Move across priorities, records, communications, approvals, Application Mode, and Canvas Mode without rebuilding the business story behind each task."
            icon={<PanelsTopLeft className="size-5" aria-hidden="true" />}
            visual={
              <GlassReadableWell className="space-y-2.5 p-4">
                {[
                  ["Home & priorities", "Ordered by goal and account context"],
                  ["Application & Canvas modes", "Structured tables and collaborative boards"],
                  ["Tasks, inbox & approvals", "Human review before protected actions"],
                  ["Domain-resolved navigation", "Server-scoped to your memberships"],
                ].map(([title, meta]) => (
                  <div
                    key={title}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-none last:pb-0"
                  >
                    <span className="text-xs font-semibold text-foreground">{title}</span>
                    <span className="font-mono text-[11px] font-medium text-muted-foreground">
                      {meta}
                    </span>
                  </div>
                ))}
              </GlassReadableWell>
            }
            footer={
              <Link
                href="/platform/workbench"
                className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Explore Human Workbench <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <BentoCard
            size="2x1"
            eyebrow="02 · AI counterpart"
            title="One Role-Aware Twin"
            description="One dynamically role-aware counterpart grounded in authorized business context, responsibilities, and goals—never separate disconnected bots."
            icon={<Sparkles className="size-5" aria-hidden="true" />}
            footer={
              <Link
                href="/platform/twin"
                className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Explore Twin Workbench <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <BentoCard
            size="1x1"
            eyebrow="03 · Spine Fabric"
            title="Business Context"
            description="Entities, relationships, events, and evidence with source lineage intact."
            icon={<Network className="size-5" aria-hidden="true" />}
            footer={
              <Link
                href="/platform/fabric"
                className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Explore Spine Fabric <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
          <BentoCard
            size="1x1"
            eyebrow="04 · Governance"
            title="Governed Runtime"
            description="Separate proposals, human approval, provider execution, and readback."
            icon={<ShieldCheck className="size-5" aria-hidden="true" />}
            footer={
              <Link
                href="/platform/runtime"
                className="inline-flex items-center gap-1.5 font-semibold text-link hover:underline"
              >
                Explore Runtime <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            }
          />
        </BentoGrid>
      </SectionShell>

      <SectionShell
        id="workbench"
        label="Human Workbench"
        headline="A workspace built around the work you actually do."
        body="Role-aware views bring records, collaborative work, communications, approvals and business context together without pretending to replace every source application."
      >
        <div className="mb-8 flex flex-wrap gap-2">
          {[
            "Home",
            "My Work",
            "Inbox",
            "Tasks",
            "My Queue",
            "Approvals",
            "Communications",
            "Business Context",
          ].map((item) => (
            <PlatformBadge key={item} tone="neutral">
              {item}
            </PlatformBadge>
          ))}
        </div>
        <InteractiveWorkbenchConcept />
      </SectionShell>

      <SectionShell
        id="twin"
        label="Twin Workbench"
        headline="Meet Twin. Your AI counterpart for real work."
        body="Twin is a first-class destination, not a generic chatbot or permanent sidebar. It adapts to the user’s role, organization, workspace, permissions and available capabilities."
        tone="white"
      >
        <div className="grid gap-6 lg:grid-cols-[0.82fr_1.18fr]">
          <div className="flex flex-col justify-center">
            <h3 className="text-2xl font-semibold tracking-tight text-foreground">
              AI builds the context. Humans stay in control.
            </h3>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                "Twin Home and priorities",
                "Relevant business context",
                "Proposals and continuity",
                "Available tools and capabilities",
                "Human approval boundaries",
                "Execution evidence",
              ].map((item) => (
                <div
                  key={item}
                  className="glass-readable-well flex items-center gap-3 rounded-xl p-3.5"
                >
                  <Check className="size-4 text-link" aria-hidden="true" />
                  <span className="text-sm font-semibold text-foreground">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <GlassPanel className="space-y-3 p-4 sm:p-6">
            <TwinContextAssembly
              sources={[
                { id: "context", label: "Sample account context", detail: "entity" },
                { id: "work", label: "Renewal work", detail: "work" },
                { id: "policy", label: "Role and policy", detail: "policy" },
              ]}
            />
            <TwinProposalCard
              title="Prepare the renewal decision brief"
              rationale="The account has an unresolved sponsor transition and an upcoming success-plan checkpoint."
              proposedWork="Summarize the evidence, draft next steps and route external communication for review."
            />
            <TwinApprovalCard
              action="Send the reviewed sponsor transition brief"
              authority="account.success.communication"
              risk="Consequential external communication"
              constraints={[
                { label: "Account owner approval" },
                { label: "Current source evidence" },
              ]}
              evidence="Illustrative sample only"
            />
            <TwinVerificationReceipt
              action="Update source record after approved execution"
              state="reconciled"
              receiptId="sample-receipt"
              sourceState="Illustrative provider readback"
              lineage="proposal → approval → execution → reconciliation"
              note="Design mockup; not evidence of a live provider operation."
            />
          </GlassPanel>
        </div>
      </SectionShell>

      <SectionShell
        id="platform"
        label="Spine Intelligence Platform"
        headline="The intelligence platform underneath connected business work."
        body="SpineWorkspace is powered by a governed context, capability, memory and execution foundation that organizations can also consume independently through APIs, supported MCP interfaces and customer-owned applications."
        tone="dark"
      >
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
          <div className="space-y-3">
            {platformLayers.map(({ index, title, body, icon: Icon, href }) => (
              <Link
                key={index}
                href={href}
                className="grid gap-3 rounded-xl border border-white/15 bg-white/5 p-4 transition-colors hover:border-white/30 hover:bg-white/10 sm:grid-cols-12 sm:items-center"
              >
                <span className="font-mono text-xs font-semibold text-white/75 sm:col-span-1">
                  {index}
                </span>
                <Icon className="size-5 text-[#60D4FF] sm:col-span-1" aria-hidden="true" />
                <div className="sm:col-span-9">
                  <p className="font-semibold text-white">{title}</p>
                  <p className="mt-1 text-sm text-white/75">{body}</p>
                </div>
                <ArrowUpRight
                  className="hidden size-4 text-white/70 sm:col-span-1 sm:ml-auto sm:block"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/8 p-6">
            <p className="font-mono text-xs font-semibold uppercase tracking-widest text-[#60D4FF]">
              Bring your own workbench
            </p>
            <h3 className="mt-3 text-xl font-semibold text-white">
              Your frontend. Our platform. One shared context.
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Use SpineWorkspace or connect customer-built experiences over the same authorized
              identity, context, and governance contracts—keeping Platform management separate from
              everyday work.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Figma Make", "Lovable", "Replit", "Vercel", "Custom React"].map((env) => (
                <span
                  key={env}
                  className="rounded-lg border border-white/15 bg-white/8 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {env}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/70">
              Possible development and hosting environments, not pre-certified vendor partnerships.
            </p>
            <Button asChild size="lg" className="mt-6 w-full rounded-xl">
              <Link href="/platform">
                Explore Spine Intelligence Platform
                <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </SectionShell>

      <SectionShell
        id="integrations"
        label="Connected ecosystem"
        headline="Keep your tools. Connect their capabilities."
        body="Spine supports catalog discovery, authorized bindings, capability activation, supported MCP access and governed invocation. Availability is shown honestly and varies by provider and environment."
      >
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {integrationCategories.map(([name, Icon, status]) => (
            <GlassPanel
              key={name}
              interactive
              className="glass-readable-well flex items-center gap-4 p-4"
            >
              <IconTile icon={Icon} />
              <div className="min-w-0 flex-1">
                <h3 className="text-base font-semibold text-foreground">{name}</h3>
                <p className="mt-1 text-xs font-medium text-muted-foreground">
                  Catalog and capability discovery
                </p>
              </div>
              <PlatformBadge tone={status === "Available" ? "success" : "neutral"}>
                {status}
              </PlatformBadge>
            </GlassPanel>
          ))}
        </div>
        <p className="mt-5 text-center text-xs font-medium leading-6 text-muted-foreground">
          Availability labels describe current catalog evidence, not universal authorization, health
          or executability for every tenant.
        </p>
      </SectionShell>

      <SectionShell
        id="solutions"
        label="Solutions"
        headline="One foundation. Different ways of working."
        body="Each solution is an entry point into the shared Workbench and Platform—not a separate application, identity system or AI runtime."
        tone="white"
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {SOLUTION_COMPOSITIONS.map(({ id, title, summary }) => (
            <Card
              key={id}
              className="glass-surface-1 bg-readable transition hover:-translate-y-0.5"
            >
              <CardHeader>
                <IconTile icon={compositionIcons[id]} />
                <CardTitle className="pt-3 text-lg">{title}</CardTitle>
                <CardDescription className="font-medium leading-6">{summary}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="link" className="h-auto justify-start px-0 text-link">
                  <Link href={SOLUTION_COMPOSITION_PATHS[id]}>
                    Explore solution <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
          <Card className="glass-surface-1 border-dashed bg-readable">
            <CardHeader>
              <IconTile icon={Layers3} />
              <CardTitle className="pt-3 text-lg">Across every solution</CardTitle>
              <CardDescription className="font-medium leading-6">
                Legal & Compliance and Platform administration stay part of the shared domain model
                and appear in each solution according to a person’s role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="link" className="h-auto justify-start px-0 text-link">
                <Link href="/solutions">
                  Explore all 13 domain solutions <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </SectionShell>

      <SectionShell
        id="how-it-works"
        label="How it works"
        headline="Connect → Understand → Work → Propose → Approve → Verify"
        body="A guided path from permitted source context to governed outcomes—with human authority preserved at every consequential boundary."
      >
        <GovernedWalkthrough />
      </SectionShell>

      <SectionShell
        id="trust"
        label="Enterprise trust"
        headline="Designed for control, not blind automation."
        body="The product experience is built around explicit authority, inspectable evidence and revocable access. No certification or compliance claim is implied here."
        tone="white"
      >
        <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(([label, Icon]) => (
            <div key={label} className="glass-readable-well flex items-center gap-3 rounded-xl p-4">
              <Icon className="size-5 shrink-0 text-link" aria-hidden="true" />
              <span className="text-sm font-semibold text-foreground">{label}</span>
            </div>
          ))}
        </div>
        <GlassPanel className="mx-auto mt-8 max-w-3xl p-6 sm:p-7">
          <h3 className="text-lg font-semibold text-foreground">What can Twin do on its own?</h3>
          <GlassReadableWell className="mt-3 p-4 text-sm font-medium leading-relaxed text-muted-foreground">
            {twinOnItsOwn}
          </GlassReadableWell>
        </GlassPanel>
      </SectionShell>

      <SectionShell
        id="pricing"
        label="Pricing preview"
        headline="Start with your workspace. Scale with your ecosystem."
        body="Commercial packaging is configurable and may consider active users, connected applications, active streams, capability usage, Twin proposals and governance requirements."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              name: "Workspace",
              description: "For a focused team establishing shared context and governed work.",
              items: ["Active users", "Connected applications", "Twin proposals"],
            },
            {
              name: "Organization",
              description: "For multiple teams coordinating across a connected business ecosystem.",
              items: ["Active streams", "Capability usage", "Governance administration"],
            },
            {
              name: "Platform",
              description: "For API, supported MCP and customer-owned application consumption.",
              items: ["Platform capabilities", "Enterprise controls", "Architecture support"],
            },
          ].map((tier, index) => (
            <Card
              key={tier.name}
              className={
                index === 1
                  ? "glass-surface-2 border-primary/40 bg-readable ring-1 ring-primary/15"
                  : "glass-surface-1 bg-readable"
              }
            >
              <CardHeader>
                <PlatformBadge tone={index === 1 ? "primary" : "neutral"} className="w-fit">
                  Configurable
                </PlatformBadge>
                <CardTitle className="pt-3 text-xl">{tier.name}</CardTitle>
                <CardDescription className="font-medium leading-6">
                  {tier.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 border-t border-border pt-5">
                  {tier.items.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm font-medium">
                      <Check className="size-4 text-link" aria-hidden="true" />
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-7 text-center">
          <Button asChild variant="outline" size="lg" className="rounded-xl bg-readable">
            <Link href="/pricing">
              Explore pricing dimensions <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </SectionShell>

      <SectionShell
        id="faq"
        label="Straight answers"
        headline="Architectural clarity before you onboard."
        body="Plain answers about source systems, governance boundaries, and how SpineWorkspace fits your stack."
        tone="white"
      >
        <GlassPanel className="mx-auto max-w-4xl bg-readable px-6 py-2">
          <Accordion type="single" collapsible>
            {faqs.map((item, index) => (
              <AccordionItem key={item.question} value={`faq-${index}`} className="border-border">
                <AccordionTrigger className="py-5 text-left text-base font-semibold text-foreground hover:no-underline">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm font-medium leading-relaxed text-muted-foreground">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </GlassPanel>
      </SectionShell>

      <section className="border-t border-navy bg-navy py-20 text-white sm:py-24">
        <div className="mx-auto max-w-[1280px] px-5 text-center sm:px-8">
          <BookOpenCheck className="mx-auto size-10 text-[#60D4FF]" aria-hidden="true" />
          <h2 className="mt-6 text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            Your business context deserves a home.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-white/75">
            Bring your people, tools and AI together around the same governed understanding of your
            business.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <Link href="/get-started">
                Get Started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-xl border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white"
            >
              <Link href="/demo">Book a Demo</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
