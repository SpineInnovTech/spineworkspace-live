import type { LucideIcon } from "lucide-react";
import {
  AppWindow,
  ArrowRight,
  Blocks,
  BookOpenCheck,
  Bot,
  Boxes,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  CircleDot,
  CloudCog,
  Code2,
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
  PanelTop,
  ReceiptText,
  RefreshCw,
  Route,
  ShieldCheck,
  Sparkles,
  Workflow,
} from "lucide-react";

import {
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

import Link from "@/components/marketing-link";
import { SectionHeader } from "@/components/marketing/section";
import { WorkbenchModeTabs } from "@/components/home/workbench-mode-tabs";

const foundationCards = [
  {
    icon: Network,
    title: "Business Context",
    body: "Connect business entities, relationships, events, knowledge and operational signals into governed context with visible provenance.",
    meta: "Entities · relationships · evidence",
  },
  {
    icon: Sparkles,
    title: "Twin",
    body: "One dynamically role-aware counterpart that works from the user’s authorized responsibilities, context and available capabilities.",
    meta: "Role-aware · contextual · bounded",
  },
  {
    icon: ShieldCheck,
    title: "Governance",
    body: "AI can prepare and recommend. Sensitive actions follow permission checks, human approval, execution verification and auditability.",
    meta: "Propose · approve · verify",
  },
] as const;

const solutions = [
  {
    icon: Handshake,
    title: "Account Success",
    body: "Bring health, renewal signals, commitments and follow-up work into one account-aware experience.",
    href: "/solutions/account-success",
  },
  {
    icon: BriefcaseBusiness,
    title: "Sales",
    body: "Connect opportunity context, customer communication and next-step preparation without replacing the CRM.",
    href: "/solutions/sales",
  },
  {
    icon: Megaphone,
    title: "Marketing",
    body: "Coordinate campaigns, content, audiences and performance signals around shared business context.",
    href: "/solutions/marketing",
  },
  {
    icon: Code2,
    title: "Product Development",
    body: "Connect customer evidence, product decisions, delivery work and technical context across teams.",
    href: "/solutions/productengineering",
  },
  {
    icon: Headphones,
    title: "Customer Support",
    body: "See customer history, service signals and escalation context before preparing the next response.",
    href: "/solutions/support",
  },
  {
    icon: Workflow,
    title: "Business Operations",
    body: "Coordinate cross-functional work, approvals and operational evidence through one governed foundation.",
    href: "/solutions/operations",
  },
] as const;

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
  },
  {
    index: "05",
    title: "Governance and verified execution",
    body: "Policy · approvals · evidence · reconciliation",
    icon: ShieldCheck,
  },
  {
    index: "04",
    title: "Context and continuity",
    body: "Spine Fabric · Business Context · Agentic Memory",
    icon: Network,
  },
  {
    index: "03",
    title: "Control plane",
    body: "Gateway · Capability Fabric · Configuration Manager",
    icon: Route,
  },
  {
    index: "02",
    title: "Capabilities",
    body: "Connectors · plugins · MCP · tools",
    icon: Boxes,
  },
  {
    index: "01",
    title: "Your ecosystem",
    body: "Business applications · data systems · AI hosts",
    icon: Layers3,
  },
] as const;

function SectionShell({
  id,
  label,
  headline,
  body,
  children,
  tone = "white",
}: {
  id: string;
  label?: string;
  headline: string;
  body?: string;
  children: React.ReactNode;
  tone?: "white" | "muted" | "dark";
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 border-t py-20 sm:py-24 ${
        tone === "dark"
          ? "border-border/20 bg-foreground text-background"
          : tone === "muted"
            ? "border-border bg-muted/45"
            : "border-border bg-background"
      }`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div
          className={
            tone === "dark" ? "[&_h2]:!text-background [&_h2~p]:!text-background/70" : undefined
          }
        >
          <SectionHeader label={label} headline={headline} body={body} />
        </div>
        {children}
      </div>
    </section>
  );
}

function IconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <span className="inline-flex size-11 items-center justify-center rounded-lg border border-primary/15 bg-primary/10 text-primary">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}

function HeroWorkbench() {
  const workItems = [
    ["Account updates", "Latest activity and key changes"],
    ["Support history", "Open and resolved requests"],
    ["Meeting notes", "Recent decisions and action items"],
  ] as const;

  return (
    <div className="overflow-hidden bg-muted/45 p-3 sm:p-5">
      <div className="overflow-hidden rounded-xl border border-primary/25 bg-card shadow-xl">
        <div className="flex items-center justify-between border-b bg-muted/45 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" aria-hidden="true">
              <span className="size-2 rounded-full bg-border" />
              <span className="size-2 rounded-full bg-primary/35" />
              <span className="size-2 rounded-full bg-primary" />
            </div>
            <span className="font-mono text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Spine Workspace · My Work
            </span>
          </div>
          <span className="hidden font-mono text-xs font-semibold uppercase tracking-widest text-primary sm:block">
            Illustrative workspace · no live data
          </span>
        </div>
        <div className="hidden items-center justify-between border-b px-4 py-3 md:flex">
          {["Workbench", "Table", "Canvas", "Documents", "Graph", "Analytics", "Twin"].map(
            (item, index) => (
              <span
                key={item}
                className={
                  index === 0
                    ? "rounded-full border border-primary bg-primary/5 px-4 py-2 text-xs font-semibold text-primary"
                    : "px-2 text-xs font-medium text-muted-foreground"
                }
              >
                {item}
              </span>
            )
          )}
        </div>
        <div className="grid md:grid-cols-6">
          <div className="hidden bg-foreground p-3 text-background/75 md:col-span-1 md:flex md:flex-col">
            <div className="mb-5 flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Network className="size-5" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              {["Home", "Recents", "Personal", "Communications", "My Work", "My Twin"].map(
                (item, index) => (
                  <div
                    key={item}
                    className={`rounded-lg px-3 py-2.5 text-xs font-medium ${
                      index === 4 ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    {item}
                  </div>
                )
              )}
            </div>
            <div className="mt-auto border-t border-background/20 pt-3 font-mono text-xs uppercase tracking-wider text-background/55">
              Governed workspace
            </div>
          </div>
          <div className="bg-muted/45 p-4 sm:p-5 md:col-span-5">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  Account success · role-aware view
                </p>
                <p className="mt-1 text-xl font-semibold tracking-tight">Customer review</p>
              </div>
              <PlatformBadge tone="primary">Same scoped context</PlatformBadge>
            </div>
            <div className="grid gap-2 sm:grid-cols-3">
              {[
                ["Goal", "Prepare next step"],
                ["Evidence", "Linked sources"],
                ["Control", "Awaiting review"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border bg-card p-3">
                  <p className="font-mono text-xs uppercase text-muted-foreground">
                    {label}
                  </p>
                  <p className="mt-1 text-sm font-semibold">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 overflow-hidden rounded-lg border bg-card">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <p className="text-sm font-semibold">Work in context</p>
                <span className="hidden font-mono text-xs uppercase tracking-wider text-muted-foreground sm:block">
                  Evidence · freshness · owner
                </span>
              </div>
              {workItems.map(([title, detail]) => (
                <div
                  key={title}
                  className="flex items-center gap-3 border-b px-4 py-3 last:border-b-0"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="truncate text-xs text-muted-foreground">{detail}</p>
                  </div>
                  <PlatformBadge tone="neutral">Visible state</PlatformBadge>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto flex w-fit -translate-y-1/2 flex-wrap justify-center gap-2 rounded-full border bg-card px-3 py-2 shadow-lg">
        {["Same governed context", "Separate continuity", "Human control"].map((item) => (
          <span key={item} className="flex items-center gap-1.5 text-xs font-medium">
            <Check className="size-3.5 text-primary" aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

function MarketingHero() {
  return (
    <section className="overflow-hidden border-b bg-background px-5 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <Badge tone="primary" className="mb-6">
              The shared workspace for humans and AI
            </Badge>
            <h1 className="max-w-4xl text-balance text-4xl font-semibold leading-[1.02] tracking-[-0.05em] text-foreground sm:text-6xl lg:text-7xl">
              One shared workspace for humans and AI.
            </h1>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-xl text-balance text-xl font-medium leading-8 text-foreground sm:text-2xl">
              Your tools stay. Your context connects. Your work moves forward.
            </p>
            <p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
              SpineWorkspace connects business context, applications, work and AI in one governed
              experience. Twin prepares actionable proposals. People remain in control.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/get-started">
                  Get Started <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/platform">Explore the Platform</Link>
              </Button>
            </div>
          </div>
        </div>
        <div className="mt-12 overflow-hidden rounded-2xl border border-primary/20 bg-card shadow-2xl shadow-primary/10">
          <HeroWorkbench />
        </div>
        <div className="mt-8 grid gap-3 border-y py-5 sm:grid-cols-3">
          {[
            ["Your systems stay authoritative.", "CRM, support, finance, contracts and more."],
            ["Humans stay in control.", "Review, decide and approve consequential work."],
            ["Context stays with the work.", "Move from insight to action across every handoff."],
          ].map(([title, detail]) => (
            <div key={title} className="flex gap-3 px-3">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold">{title}</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
              </div>
            </div>
          ))}
        </div>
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
    <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
      <Card className="border-danger/20 bg-card">
        <CardHeader>
          <Badge tone="danger" className="w-fit">
            Before
          </Badge>
          <CardTitle className="text-xl">Every tool carries a fragment</CardTitle>
          <CardDescription>
            Decisions stall while people and AI repeatedly gather context that is already somewhere
            in the business.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {sources.map(([name, Icon]) => (
            <div
              key={name}
              className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-muted/50 p-3 text-center"
            >
              <Icon className="size-5 text-muted-foreground" aria-hidden="true" />
              <span className="text-xs font-medium text-muted-foreground">{name}</span>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="border-primary/25 bg-muted/45 shadow-lg">
        <CardHeader>
          <Badge tone="success" className="w-fit">
            With Spine
          </Badge>
          <CardTitle className="text-xl">Context meets at the work</CardTitle>
          <CardDescription>
            Authorized sources contribute to governed business context that people and AI can
            inspect and use.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid items-center gap-3 sm:grid-cols-[1fr_auto_1.25fr_auto_1fr]">
            <div className="space-y-2">
              {["Source systems", "Business apps", "Human decisions"].map((item) => (
                <div
                  key={item}
                  className="rounded-lg border border-primary/15 bg-card px-3 py-2 text-center text-xs font-medium"
                >
                  {item}
                </div>
              ))}
            </div>
            <ArrowRight
              className="mx-auto hidden size-5 text-primary sm:block"
              aria-hidden="true"
            />
            <div className="relative rounded-xl border border-primary/30 bg-card p-5 text-center shadow-sm">
              <div className="mx-auto grid size-14 grid-cols-2 gap-1 rounded-xl border border-primary/20 bg-primary/5 p-2">
                {[0, 1, 2, 3].map((item) => (
                  <span key={item} className="rounded-sm bg-primary" />
                ))}
              </div>
              <p className="mt-3 font-semibold">Shared business context</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Entities · relationships · evidence · policy
              </p>
            </div>
            <ArrowRight
              className="mx-auto hidden size-5 text-primary sm:block"
              aria-hidden="true"
            />
            <div className="space-y-2">
              {["People + Twin", "Governed execution", "Verified outcomes"].map((item, index) => (
                <div
                  key={item}
                  className={`rounded-lg border px-3 py-2 text-center text-xs font-medium ${
                    index === 1
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-primary/15 bg-card"
                  }`}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 grid gap-2 border-t border-primary/15 pt-4 text-center text-xs font-medium text-muted-foreground sm:grid-cols-3">
            <span>Your systems stay authoritative</span>
            <span>Humans stay in control</span>
            <span>Context stays with the work</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function SpineMarketingHome() {
  return (
    <>
      <MarketingHero />

      <SectionShell
        id="problem"
        label="The context gap"
        headline="Your business is connected. Its context isn’t."
        body="Connecting applications moves data. It does not automatically create shared business understanding, durable decisions or governed authority."
        tone="muted"
      >
        <ProblemFlow />
      </SectionShell>

      <SectionShell
        id="foundations"
        label="Three foundations"
        headline="Context you own. AI you rent. Approval in between."
        body="A durable business foundation stays independent from any one model, interface or provider."
      >
        <div className="grid gap-5 md:grid-cols-3">
          {foundationCards.map(({ icon, title, body, meta }) => (
            <Card
              key={title}
              className="group border-border/80 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <CardHeader>
                <IconTile icon={icon} />
                <CardTitle className="pt-3 text-xl">{title}</CardTitle>
                <CardDescription className="leading-6">{body}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="border-t pt-4 font-mono text-xs text-muted-foreground">{meta}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="workbench"
        label="Human Workbench"
        headline="A workspace built around the work you actually do."
        body="Role-aware views bring records, collaborative work, communications, approvals and business context together without pretending to replace every source application."
        tone="muted"
      >
        <div className="mb-6 flex flex-wrap gap-2">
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
        <WorkbenchModeTabs />
      </SectionShell>

      <SectionShell
        id="twin"
        label="Twin Workbench"
        headline="Meet Twin. Your AI counterpart for real work."
        body="Twin is a first-class destination, not a generic chatbot or permanent sidebar. It adapts to the user’s role, organization, workspace, permissions and available capabilities."
      >
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-center">
            <p className="text-2xl font-semibold tracking-tight text-foreground">
              AI builds the context. Humans stay in control.
            </p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {[
                "Twin Home and priorities",
                "Relevant business context",
                "Proposals and continuity",
                "Available tools and capabilities",
                "Human approval boundaries",
                "Execution evidence",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-lg border bg-card p-3">
                  <Check className="size-4 text-success" aria-hidden="true" />
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3 rounded-xl border bg-muted/45 p-4 sm:p-6">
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
          </div>
        </div>
      </SectionShell>

      <SectionShell
        id="platform"
        label="Spine Intelligence Platform"
        headline="The intelligence platform underneath connected business work."
        body="SpineWorkspace is powered by a governed context, capability, memory and execution foundation that organizations can also consume independently through APIs, supported MCP interfaces and customer-owned applications."
        tone="dark"
      >
        <div className="grid gap-3 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="space-y-3">
            {platformLayers.map(({ index, title, body, icon: Icon }) => (
              <div
                key={index}
                className="grid gap-3 rounded-lg border border-background/15 bg-background/5 p-4 sm:grid-cols-12 sm:items-center"
              >
                <span className="font-mono text-xs text-background/60 sm:col-span-1">{index}</span>
                <Icon className="size-5 text-primary sm:col-span-1" aria-hidden="true" />
                <div className="sm:col-span-10">
                  <p className="font-semibold text-background">{title}</p>
                  <p className="mt-1 text-sm text-background/65">{body}</p>
                </div>
              </div>
            ))}
          </div>
          <Button asChild size="lg" className="mt-4 lg:mt-0">
            <Link href="/platform">
              Explore Spine Intelligence Platform
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </SectionShell>

      <SectionShell
        id="integrations"
        label="Connected ecosystem"
        headline="Keep your tools. Connect their capabilities."
        body="Spine supports catalog discovery, authorized bindings, capability activation, supported MCP access and governed invocation. Availability is shown honestly and varies by provider and environment."
        tone="muted"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {integrationCategories.map(([name, Icon, status]) => (
            <Card key={name} className="flex-row items-center gap-4 p-4 py-4">
              <IconTile icon={Icon} />
              <div className="min-w-0 flex-1">
                <CardTitle className="text-base">{name}</CardTitle>
                <CardDescription className="mt-1">Catalog and capability discovery</CardDescription>
              </div>
              <PlatformBadge tone={status === "Available" ? "success" : "neutral"}>
                {status}
              </PlatformBadge>
            </Card>
          ))}
        </div>
        <p className="mt-5 text-center text-xs leading-6 text-muted-foreground">
          Availability labels describe current catalog evidence, not universal authorization, health
          or executability for every tenant.
        </p>
      </SectionShell>

      <SectionShell
        id="solutions"
        label="Solutions"
        headline="One foundation. Different ways of working."
        body="Each solution is an entry point into the shared Workbench and Platform—not a separate application, identity system or AI runtime."
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {solutions.map(({ icon, title, body, href }) => (
            <Card key={title} className="group transition hover:-translate-y-1 hover:shadow-lg">
              <CardHeader>
                <IconTile icon={icon} />
                <CardTitle className="pt-3 text-lg">{title}</CardTitle>
                <CardDescription className="leading-6">{body}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button asChild variant="link" className="h-auto justify-start px-0">
                  <Link href={href}>
                    Explore solution <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="how-it-works"
        label="How it works"
        headline="Connect → Understand → Work → Propose → Approve → Verify"
        body="A guided path from permitted source context to governed outcomes—with human authority preserved at every consequential boundary."
        tone="muted"
      >
        <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
          {[
            ["01", "Connect", "Authorize the sources and capabilities that matter."],
            ["02", "Understand", "Assemble entities, signals, relationships and evidence."],
            ["03", "Work", "Coordinate the work in role-aware views and Canvas."],
            ["04", "Propose", "Twin prepares a bounded, inspectable next step."],
            ["05", "Approve", "People review consequential actions before execution."],
            ["06", "Verify", "Read back, reconcile and retain evidence of what changed."],
          ].map(([index, title, body]) => (
            <Card key={index} className="gap-3 py-4">
              <CardContent className="px-4">
                <span className="font-mono text-xs font-semibold text-primary">{index}</span>
                <p className="mt-3 font-semibold">{title}</p>
                <p className="mt-2 text-xs leading-5 text-muted-foreground">{body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-6 flex items-center justify-center gap-3 rounded-xl border border-warning/25 bg-warning/5 p-4 text-center">
          <CircleDot className="size-5 shrink-0 text-warning" aria-hidden="true" />
          <p className="text-sm font-medium">
            A Twin proposal is not canonical business truth. Approval, execution verification and
            reconciliation remain separate governed steps.
          </p>
        </div>
      </SectionShell>

      <SectionShell
        id="trust"
        label="Enterprise trust"
        headline="Designed for control, not blind automation."
        body="The product experience is built around explicit authority, inspectable evidence and revocable access. No certification or compliance claim is implied here."
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {trust.map(([label, Icon]) => (
            <div key={label} className="flex items-center gap-3 rounded-lg border bg-card p-4">
              <Icon className="size-5 text-primary" aria-hidden="true" />
              <span className="text-sm font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </SectionShell>

      <SectionShell
        id="pricing"
        label="Pricing preview"
        headline="Start with your workspace. Scale with your ecosystem."
        body="Commercial packaging is configurable and may consider active users, connected applications, active streams, capability usage, Twin proposals and governance requirements."
        tone="muted"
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
              className={index === 1 ? "border-primary/40 shadow-lg ring-1 ring-primary/15" : ""}
            >
              <CardHeader>
                <PlatformBadge tone={index === 1 ? "primary" : "neutral"} className="w-fit">
                  Configurable
                </PlatformBadge>
                <CardTitle className="pt-3 text-xl">{tier.name}</CardTitle>
                <CardDescription className="leading-6">{tier.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 border-t pt-5">
                  {tier.items.map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm">
                      <Check className="size-4 text-success" aria-hidden="true" />
                      {item}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <div className="mt-7 text-center">
          <Button asChild variant="outline" size="lg">
            <Link href="/pricing">
              Explore pricing dimensions <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </SectionShell>

      <section className="border-t border-primary/15 bg-foreground py-20 text-background sm:py-24">
        <div className="mx-auto max-w-5xl px-5 text-center sm:px-8">
          <BookOpenCheck className="mx-auto size-10 text-primary" aria-hidden="true" />
          <p className="mt-6 text-3xl font-semibold tracking-tight text-background sm:text-5xl">
            Your business context deserves a home.
          </p>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-background/70">
            Bring your people, tools and AI together around the same governed understanding of your
            business.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg">
              <Link href="/get-started">
                Get Started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-background/25 bg-transparent text-background hover:bg-background/10 hover:text-background"
            >
              <Link href="/demo">Book a Demo</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
