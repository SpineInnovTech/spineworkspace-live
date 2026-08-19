"use client";

import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleCheck,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { useState } from "react";

const productLinks = [
  ["Product", "/product"],
  ["Workbench", "/workbench"],
  ["Twin AI", "/ai"],
  ["Solutions", "/solutions"],
  ["Integrations", "/integrations"],
  ["Marketplace", "/marketplace"],
  ["Pricing", "/pricing"],
] as const;

const companyLinks = [
  ["Platform", "/platform"],
  ["Security", "/security"],
  ["Company", "/company"],
  ["Developers", "/developers"],
  ["Contact", "/contact"],
] as const;

const roles = [
  [
    "Founder",
    "See the whole company. Work on what matters.",
    "Pipeline, product, hiring, cash, and investor updates.",
    "Prepares briefings, flags material changes, and explains cross-functional risk.",
  ],
  [
    "Sales",
    "Work the deal. Not the tools.",
    "Deal state, stakeholders, email history, and risk signals.",
    "Summarizes movement, prepares outreach, and proposes next actions with evidence.",
  ],
  [
    "Account Success",
    "Every account. Every signal. Every action.",
    "Health, renewals, commitments, support history, and escalation paths.",
    "Flags renewal risk, prepares QBRs, and keeps commitments from going stale.",
  ],
  [
    "Support",
    "Resolve the case with the full story.",
    "Customer history, prior issues, SLA timing, and product context.",
    "Summarizes cases, suggests responses, and flags escalation risk.",
  ],
  [
    "Engineering",
    "Ship with customer context, not just tickets.",
    "Product, incidents, customer impact, and delivery risk.",
    "Connects issues to impact, summarizes incidents, and prepares release context.",
  ],
  [
    "Finance / RevOps",
    "Revenue operations without spreadsheet archaeology.",
    "Invoices, payments, approvals, budgets, and pipeline signals.",
    "Explains the context behind every number and proposes the next governed action.",
  ],
  [
    "Marketing",
    "Campaign work with customer and revenue context.",
    "Campaigns, content, performance, and approvals.",
    "Drafts briefs, summarizes performance, and identifies gaps.",
  ],
  [
    "Operations",
    "Cross-functional execution without blind spots.",
    "Work queues, handoffs, workflow execution, and risk signals.",
    "Spots gaps before they slow the company down and prepares clear handoffs.",
  ],
] as const;

function Button({
  children,
  href = "#",
  variant = "primary",
}: {
  children: React.ReactNode;
  href?: string;
  variant?: "primary" | "quiet" | "outline";
}) {
  return (
    <a
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-[transform,background-color,color,border-color,box-shadow] hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${variant === "primary" ? "bg-primary text-primary-foreground shadow-[0_8px_24px_rgba(26,82,75,.18)]" : variant === "outline" ? "border border-border bg-card text-foreground hover:bg-muted" : "text-foreground hover:bg-muted"}`}
    >
      {children}
    </a>
  );
}

function Header({ company }: { company: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="sticky top-0 z-50 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="flex items-center gap-3 font-semibold tracking-[-.03em]">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <span className="size-2 rounded-full bg-accent" />
            </span>
            {company ? "IntegrateWise" : "Spine Workspace"}
          </a>
          <nav className="hidden items-center gap-7 text-sm text-muted-foreground lg:flex">
            {(company ? companyLinks : productLinks).map(([label, href]) => (
              <a key={label} href={href} className="transition-colors hover:text-foreground">
                {label}
              </a>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <Button
              href={company ? "https://auth.spineworkspace.com" : "https://app.spineworkspace.com"}
              variant="quiet"
            >
              {company ? "Customer login" : "Login"}
            </Button>
            <Button
              href={
                company ? "https://spineworkspace.com" : "https://activation.spineworkspace.com"
              }
            >
              {company ? "See the product" : "Start Workspace"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
          <button
            className="rounded-full p-2 lg:hidden"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
        {open && (
          <div className="border-t border-border bg-background px-5 py-5 lg:hidden">
            <nav className="flex flex-col gap-4 text-sm">
              {(company ? companyLinks : productLinks).map(([label, href]) => (
                <a key={label} href={href} onClick={() => setOpen(false)}>
                  {label}
                </a>
              ))}
              <Button
                href={
                  company ? "https://spineworkspace.com" : "https://activation.spineworkspace.com"
                }
              >
                {company ? "See the product" : "Start Workspace"}
                <ArrowRight className="size-4" />
              </Button>
            </nav>
          </div>
        )}
      </header>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 font-mono text-xs uppercase tracking-[.18em] text-primary">{children}</p>
  );
}
function ArrowLink({ children, href = "#" }: { children: React.ReactNode; href?: string }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-[gap,color] hover:gap-3 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      {children}
      <ArrowRight className="size-4" />
    </a>
  );
}
function TrustList() {
  return (
    <ul className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
      {[
        "Host-controlled authentication",
        "Tenant and workspace isolation",
        "Role-aware projections",
        "Approval-gated execution",
        "Evidence-backed proposals",
        "Reconciliation before completion",
        "Append-only audit trails",
        "Model-independent context ownership",
      ].map((item) => (
        <li key={item} className="flex items-center gap-3">
          <CircleCheck className="size-4 shrink-0 text-accent" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function CompanyHome() {
  return (
    <>
      <Header company />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-32">
          <div className="max-w-4xl">
            <SectionLabel>The operational continuity platform</SectionLabel>
            <h1 className="max-w-4xl text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl lg:text-8xl">
              We build the infrastructure for{" "}
              <em className="text-primary">self-organizing work.</em>
            </h1>
            <p className="mt-8 max-w-2xl text-pretty text-lg leading-8 text-muted-foreground">
              IntegrateWise creates the platform layer that lets humans and AI work across connected
              systems without rebuilding context, copying credentials, or trusting ungoverned
              automation.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button href="https://spineworkspace.com">
                Explore Spine Workspace <ArrowRight className="size-4" />
              </Button>
              <Button href="#platform" variant="outline">
                Learn about the platform
              </Button>
            </div>
          </div>
          <div className="mt-16 grid gap-3 sm:grid-cols-3">
            <MiniStat value="Tenant-scoped" label="Truth stays isolated by design" />
            <MiniStat value="Policy-gated" label="Authority remains governed" />
            <MiniStat value="Reconciled" label="Completion is confirmed" />
          </div>
        </section>
        <section id="platform" className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-28">
            <div>
              <SectionLabel>What IntegrateWise builds</SectionLabel>
              <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-5xl">
                Work is becoming connected, contextual, and AI-assisted. The infrastructure has to
                change.
              </h2>
            </div>
            <div className="space-y-7 text-lg leading-8 text-muted-foreground">
              <p>
                Modern teams work across CRMs, email, calendars, documents, chats, ticketing
                systems, code repositories, finance tools, support platforms, and AI hosts. But
                today, people still carry the context manually.
              </p>
              <p>
                IntegrateWise builds the platform foundation for a different model: identity,
                context, capabilities, memory, governance, execution, and reconciliation working
                together underneath the surface.
              </p>
            </div>
          </div>
        </section>
        <Pillars />
        <section className="section-dark">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <SectionLabel>Trust model</SectionLabel>
            <div className="grid gap-12 lg:grid-cols-2">
              <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
                AI can propose. <span className="text-accent">Authority stays governed.</span>
              </h2>
              <div>
                <p className="text-lg leading-8 text-primary-foreground/70">
                  AI can summarize, explain, draft, prepare, and propose. But consequential actions
                  move through identity, permissions, policy, approval, execution, provider
                  confirmation, reconciliation, and audit.
                </p>
                <div className="mt-10 border-t border-primary-foreground/15 pt-8">
                  <TrustList />
                </div>
              </div>
            </div>
          </div>
        </section>
        <FinalCTA company />
      </main>
      <Footer company />
    </>
  );
}
function MiniStat({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="font-mono text-2xl text-primary">{value}</p>
      <p className="mt-5 text-sm text-muted-foreground">{label}</p>
    </div>
  );
}
function Pillars() {
  const items = [
    [
      "The Adaptive Spine",
      "The logical base connecting entities, relationships, work state, and history. One tenant-scoped truth. Many projections.",
    ],
    [
      "Governed Execution",
      "AI proposes. Authority is separate. Every external action passes through policy, approval, and reconciliation.",
    ],
    [
      "The MCP Boundary",
      "A governed protocol boundary for AI hosts to discover capabilities and invoke tools without bypassing security.",
    ],
  ];
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
      <SectionLabel>Company platform</SectionLabel>
      <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
        <h2 className="max-w-2xl text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
          One Auth. One Spine. Every Surface.
        </h2>
        <ArrowLink href="/platform/adaptive-spine">Explore the architecture</ArrowLink>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {items.map(([title, body], i) => (
          <article key={title} className="rounded-2xl border border-border bg-card p-7">
            <span className="font-mono text-sm text-primary">0{i + 1}</span>
            <h3 className="mt-14 text-xl font-semibold">{title}</h3>
            <p className="mt-4 leading-7 text-muted-foreground">{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProductHome() {
  return (
    <>
      <Header company={false} />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 pb-20 pt-20 lg:px-8 lg:pb-28 lg:pt-32">
          <div className="max-w-5xl">
            <SectionLabel>The self-organizing workspace</SectionLabel>
            <h1 className="text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl lg:text-8xl">
              Your work is already spread everywhere.{" "}
              <em className="text-primary">Spine Workspace assembles what you need.</em>
            </h1>
            <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
              Spine Workspace continuously gathers and links context from your connected ecosystem,
              then assembles the views, knowledge, signals, AI assistance, and capabilities you need
              for the work in front of you.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button href="https://activation.spineworkspace.com">
                Start Workspace <ArrowRight className="size-4" />
              </Button>
              <Button href="https://activation.spineworkspace.com?source=plugin" variant="outline">
                Install Plugin
              </Button>
            </div>
          </div>
          <div className="workspace-card mt-16 grid gap-4 p-4 sm:grid-cols-[.8fr_1.2fr] sm:p-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="size-2 rounded-full bg-accent" />
                Assembled workspace
              </div>
              {["Renewal at risk", "QBR preparation", "Open commitments", "Twin briefing"].map(
                (item, i) => (
                  <div
                    key={item}
                    className={`rounded-xl border p-4 text-sm ${i === 0 ? "border-primary/30 bg-primary/5" : "border-border bg-background"}`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{item}</span>
                      <ArrowRight className="size-4 text-primary" />
                    </div>
                    <span className="mt-2 block text-xs text-muted-foreground">
                      Connected context, ready to work
                    </span>
                  </div>
                )
              )}
            </div>
            <div className="min-h-64 rounded-xl bg-primary p-7 text-primary-foreground">
              <div className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Sparkles className="size-4 text-accent" />
                Twin
              </div>
              <h3 className="mt-12 max-w-sm text-3xl font-medium tracking-[-.04em]">
                Stop taking work to AI. Let AI come to the work.
              </h3>
              <p className="mt-4 max-w-sm leading-7 text-primary-foreground/70">
                Silent by default. Material when it matters.
              </p>
              <div className="mt-8 flex items-center gap-2 text-xs text-accent">
                <ShieldCheck className="size-4" />
                Approval stays with you
              </div>
            </div>
          </div>
        </section>
        <section aria-label="Connected ecosystem" className="border-y border-border bg-card">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-8 lg:flex-row lg:items-center lg:justify-between lg:px-8">
            <p className="max-w-xs text-sm font-medium text-foreground">
              Works across the systems where your teams already work
            </p>
            <div className="flex flex-wrap gap-x-7 gap-y-3 font-mono text-xs uppercase tracking-[.12em] text-muted-foreground">
              <span>Salesforce</span>
              <span>Slack</span>
              <span>GitHub</span>
              <span>Jira</span>
              <span>Google Workspace</span>
              <span>Stripe</span>
            </div>
          </div>
        </section>
        <section id="how" className="scroll-mt-24 border-b border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-[.8fr_1.2fr] lg:px-8 lg:py-28">
            <div>
              <SectionLabel>The hidden tax</SectionLabel>
              <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-5xl">
                You do not have a tool problem. You have a context problem.
              </h2>
            </div>
            <div className="space-y-6 text-lg leading-8 text-muted-foreground">
              <p>
                Your customers live in your CRM. Conversations live in email and Slack. Decisions
                live in meetings. Tasks live in project tools. AI only knows what you paste into it.
              </p>
              <p>
                Every morning, you rebuild the same picture. Every handoff loses context. Every AI
                conversation starts from zero.
              </p>
              <p className="font-medium text-foreground">
                Spine Workspace removes the manual bridge between your tools, your work, and your
                AI.
              </p>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
          <SectionLabel>Built around the work</SectionLabel>
          <div className="grid gap-12 lg:grid-cols-[.8fr_1.2fr]">
            <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
              One surface. Assembled around what you are doing.
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                [
                  "Context Assembly",
                  "Your role, active entity, lifecycle stage, changes, unresolved items, and permissions build the view.",
                ],
                ["Governed action", "Express intent. Govern action. Confirm reality. Continue."],
                [
                  "Twin",
                  "Explain, draft, prepare, identify risks, and propose next actions from the same context you see.",
                ],
                [
                  "Adaptive Spine",
                  "Connected context, relationships, events, evidence, memory, decisions, and outcomes.",
                ],
              ].map(([title, body]) => (
                <article key={title} className="border-t border-border pt-5">
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-3 leading-7 text-muted-foreground">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section-dark">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-28">
            <div className="grid gap-12 lg:grid-cols-2">
              <div>
                <SectionLabel>Twin AI</SectionLabel>
                <h2 className="text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
                  AI suggests. <span className="text-accent">You decide.</span> The system confirms.
                </h2>
              </div>
              <div>
                <p className="text-lg leading-8 text-primary-foreground/70">
                  Twin works from the same assembled context you do. It drafts communications,
                  prepares briefs, identifies risks, and proposes next actions. It never becomes the
                  authority.
                </p>
                <div className="mt-8 space-y-3 text-sm text-primary-foreground/70">
                  {[
                    "Requested",
                    "Awaiting approval",
                    "Executing",
                    "Accepted by provider",
                    "Reconciling",
                    "Verified",
                  ].map((item, i) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 border-b border-primary-foreground/10 pb-3"
                    >
                      <span
                        className={`size-2 rounded-full ${i === 5 ? "bg-accent" : "bg-primary-foreground/30"}`}
                      />
                      {item}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
        <FinalCTA company={false} />
      </main>
      <Footer company={false} />
    </>
  );
}

function DetailPage({ slug, company }: { slug: string[]; company: boolean }) {
  const key = slug.join("/");
  const roleKey = slug[0] === "solutions" ? slug[1] : slug[0];
  const role = roles.find(
    ([name]) => name.toLowerCase().replaceAll(" ", "-").replace("/", "-") === roleKey
  );
  const content: Record<string, [string, string, string]> = {
    product: [
      "Product",
      "The Self-Organizing Workspace",
      "Not another dashboard. Not another AI chat. A workspace that assembles itself around the work.",
    ],
    "product/workbench": [
      "Adaptive Workbench",
      "The surface where work happens.",
      "Every view is assembled from identity, role, active work, connected context, capabilities, policy, and continuity.",
    ],
    "product/ai": [
      "Twin",
      "Stop taking work to AI. Let AI come to the work.",
      "Twin is not a chatbot bolted onto a dashboard. It is an AI participant inside the same governed workspace.",
    ],
    platform: [
      "Platform",
      "The system underneath the self-organizing workspace.",
      "One Auth, the Adaptive Spine, Context Assembly, Capability Fabric, governed execution, evidence, reconciliation, memory, and observability.",
    ],
    integrations: [
      "Integrations",
      "Your ecosystem stays. Spine Workspace connects it.",
      "An integration connects the system. A connector exposes governed access. Capabilities describe what can be done. Reconciliation confirms what actually happened.",
    ],
    security: [
      "Security",
      "Trust is architectural, not a feature.",
      "Spine Workspace separates identity, intelligence, authority, execution, evidence, and reconciliation so teams can use AI inside real work without giving up control.",
    ],
    pricing: [
      "Pricing",
      "Pay for assembled context and governed execution.",
      "You are not paying for another integration list. You are paying to assemble context, work with AI inside it, and confirm reality.",
    ],
    "platform/adaptive-spine": [
      "Adaptive Spine",
      "One Auth. One Spine. Every Surface.",
      "The operational backbone that keeps context continuous across tools, people, AI, and time.",
    ],
  };
  const companyContent: Record<string, [string, string, string]> = {
    platform: [
      "Platform",
      "The layer between fragmented tools and AI.",
      "The platform assembles context, governs action, and preserves continuity underneath the workspace.",
    ],
    "platform/adaptive-spine": [
      "Adaptive Spine",
      "One truth. Many projections.",
      "The logical base that holds context, memory, relationships, and continuity.",
    ],
    "platform/capability-fabric": [
      "Capability Fabric",
      "Semantic intent vs. tool execution.",
      "Capabilities define the business action. Tools implement it.",
    ],
    "platform/mcp": [
      "MCP Boundary",
      "Governed protocol for AI hosts.",
      "MCP lets AI hosts discover and invoke capabilities through a controlled boundary.",
    ],
    "platform/governance": [
      "Governance",
      "Proposal, approval, reconciliation.",
      "AI can propose. Humans or policy can approve. The system reconciles what happened.",
    ],
    security: [
      "Security",
      "Built for enterprise trust.",
      "Tenant isolation, host-projected connections, and audit trails are part of the platform design.",
    ],
    company: [
      "Company",
      "Building the operating layer for human + AI continuity.",
      "IntegrateWise exists to make connected work safer, clearer, and easier to scale.",
    ],
    developers: [
      "Developers",
      "Build on governed primitives.",
      "Documentation, APIs, and integration guidance help extend the platform without breaking the trust model.",
    ],
    contact: [
      "Enterprise Contact",
      "Talk to enterprise sales.",
      "For custom deployments, SSO, data residency, and enterprise requirements, contact the team directly.",
    ],
  };
  const data = (company
    ? companyContent[key] || companyContent[slug[0]]
    : content[key] || content[slug[0]]) || [
    "IntegrateWise",
    "Connected work, governed from the foundation.",
    "Explore the platform and product surfaces built around continuity.",
  ];
  if (role && !company) return <RolePage role={role} />;
  return (
    <>
      <Header company={false} />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-36">
          <SectionLabel>{data?.[0] || "Spine Workspace"}</SectionLabel>
          <h1 className="max-w-4xl text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl">
            {data?.[1] ||
              "Everything connected underneath. Everything you need assembled on the surface."}
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">{data?.[2]}</p>
          <div className="mt-10">
            <Button href="https://activation.spineworkspace.com">
              Start Workspace <ArrowRight className="size-4" />
            </Button>
          </div>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-5 px-5 py-20 sm:grid-cols-2 lg:grid-cols-3 lg:px-8">
            {["Connect", "Gather", "Assemble", "Work", "Continue", "Confirm reality"].map(
              (title, i) => (
                <article key={title} className="rounded-2xl border border-border p-6">
                  <span className="font-mono text-sm text-primary">0{i + 1}</span>
                  <h2 className="mt-10 font-semibold">{title}</h2>
                  <p className="mt-3 leading-7 text-muted-foreground">
                    {
                      [
                        "Link the systems your team already uses through governed connectors.",
                        "Normalize and link entities, events, documents, messages, and signals.",
                        "Build the surface based on role, active work, permissions, and freshness.",
                        "You and Twin work from the same assembled context.",
                        "Memory and state carry forward. You never start from zero.",
                        "Completed means confirmed, not guessed.",
                      ][i]
                    }
                  </p>
                </article>
              )
            )}
          </div>
        </section>
        <FinalCTA company={false} />
      </main>
      <Footer company={false} />
    </>
  );
}
function RolePage({ role }: { role: readonly [string, string, string, string] }) {
  return (
    <>
      <Header company={false} />
      <main id="main-content">
        <section className="hero-grid mx-auto max-w-7xl px-5 py-24 lg:px-8 lg:py-36">
          <SectionLabel>Solutions / {role[0]}</SectionLabel>
          <h1 className="max-w-4xl text-balance text-5xl font-medium leading-[.98] tracking-[-.06em] sm:text-7xl">
            {role[1]}
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">
            Spine Workspace assembles the context, signals, and capabilities your role needs to move
            work forward.
          </p>
        </section>
        <section className="border-y border-border bg-card">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
            <div>
              <SectionLabel>What gets assembled</SectionLabel>
              <p className="text-2xl leading-10 tracking-[-.03em]">{role[2]}</p>
            </div>
            <div>
              <SectionLabel>Twin in this context</SectionLabel>
              <p className="text-2xl leading-10 tracking-[-.03em]">{role[3]}</p>
            </div>
          </div>
        </section>
        <FinalCTA company={false} />
      </main>
      <Footer company={false} />
    </>
  );
}
function FinalCTA({ company }: { company: boolean }) {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-32">
      <div className="rounded-3xl bg-primary p-8 text-primary-foreground sm:p-14 lg:p-20">
        <SectionLabel>{company ? "IntegrateWise" : "Spine Workspace"}</SectionLabel>
        <h2 className="max-w-3xl text-balance text-4xl font-medium tracking-[-.05em] sm:text-6xl">
          {company
            ? "The future of work is a governed, self-organizing workspace."
            : "Everything connected underneath. Everything you need assembled on the surface."}
        </h2>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button
            href={company ? "https://spineworkspace.com" : "https://activation.spineworkspace.com"}
          >
            {company ? "Explore Spine Workspace" : "Start Workspace"}
            <ArrowRight className="size-4" />
          </Button>
          <Button href={company ? "mailto:hello@integratewise.ai" : "/product"} variant="quiet">
            {company ? "Contact IntegrateWise" : "See how it works"}
          </Button>
        </div>
      </div>
    </section>
  );
}
function Footer({ company }: { company: boolean }) {
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 text-sm text-muted-foreground lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div>
          <p className="font-semibold text-foreground">
            {company ? "IntegrateWise" : "Spine Workspace"}
          </p>
          <p className="mt-2">
            {company
              ? "Infrastructure for self-organizing work."
              : "The Self-Organizing Workspace."}
          </p>
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          {(company
            ? [
                ["Platform", "#platform"],
                ["Product", "https://spineworkspace.com"],
                ["Docs", "https://docs.spineworkspace.com"],
                ["Security", "/security"],
              ]
            : [
                ["Product", "/product"],
                ["Solutions", "/solutions"],
                ["Pricing", "/pricing"],
                ["Built on IntegrateWise", "https://integratewise.ai"],
              ]
          ).map(([label, href]) => (
            <a key={label} href={href} className="hover:text-foreground">
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function MarketingSite({
  slug = [],
  company = false,
}: {
  slug?: string[];
  company?: boolean;
}) {
  return (
    <div className={company ? "company-site" : "product-site"}>
      {slug.length === 0 ? (
        company ? (
          <CompanyHome />
        ) : (
          <ProductHome />
        )
      ) : (
        <DetailPage slug={slug} company={company} />
      )}
    </div>
  );
}
export function CompanySite() {
  return <CompanyHome />;
}
