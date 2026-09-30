"use client";

/**
 * SpineWorkspace Landing Page — editorial layout, data-store framing.
 *
 * Design: @spineworkspace/design-system tokens (light, Salesforce blue primary).
 * Flow: Landing → /login (auth-first, Descope-only).
 * Canon: ADR-2026-09-24-01 — Business Context is the center.
 * Directive: Spine = data fabric / data store, never biological.
 *
 * Layout: Left-aligned editorial. Sections vary in structure.
 * Typography: Archivo (display + body), tabular-nums for data.
 */

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Target,
  TrendingUp,
  Activity,
  Zap,
  Lock,
  RefreshCw,
  Globe,
  Users,
  Database,
  Eye,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Role projection data ──────────────────────────────────────── */

const ROLE_PROJECTIONS = {
  cs: {
    title: "Customer Success",
    icon: Users,
    signal: "3 converging risk signals: usage -34%, critical ticket, overdue invoice",
    context: "Acme Corp · $2.4M ARR · Renewal in 37 days",
    twin: "Prepare Executive Recovery Brief",
    kpis: [
      { label: "Health Score", value: "At Risk", trend: "↓" },
      { label: "Open Cases", value: "2", trend: "1 Critical" },
      { label: "NRR", value: "108%", trend: "Target: 115%" },
    ],
  },
  sales: {
    title: "Sales",
    icon: TrendingUp,
    signal: "Deal stalled 8 days in Legal Review",
    context: "Acme Corp · $180k Expansion · Decision Maker: CPO",
    twin: "Draft commercial concession for VP Sales review",
    kpis: [
      { label: "Pipeline", value: "$4.2M", trend: "+12%" },
      { label: "Win Rate", value: "34%", trend: "+2%" },
      { label: "Avg Deal", value: "$29k", trend: "-$2k" },
    ],
  },
  finance: {
    title: "Finance",
    icon: Target,
    signal: "Invoice $48,200 is 14 days past due",
    context: "Acme Corp · Net 30 · $2.4M ACV",
    twin: "Draft accounts receivable reminder with payment link",
    kpis: [
      { label: "Overdue", value: "$48.2k", trend: "14 days" },
      { label: "MRR", value: "$182.5k", trend: "+8.4%" },
      { label: "Burn", value: "$42k/mo", trend: "Target: <$50k" },
    ],
  },
  engineering: {
    title: "Engineering",
    icon: Zap,
    signal: "Rate limit warnings on batch ingestion API",
    context: "Acme Corp · P99: 142ms · 1 P1 Bug",
    twin: "Link Sentry trace with Zendesk #40291 for triage",
    kpis: [
      { label: "Error Rate", value: "0.04%", trend: "stable" },
      { label: "P99 Latency", value: "142ms", trend: "target: <200ms" },
      { label: "Uptime", value: "99.7%", trend: "Target: 99.9%" },
    ],
  },
  executive: {
    title: "Executive",
    icon: ShieldCheck,
    signal: "Account health at risk 37 days before $2.4M renewal",
    context: "Acme Corp · Strategic Account · High Priority",
    twin: "Generate CEO-to-CEO touchpoint email",
    kpis: [
      { label: "ARR", value: "$2.19M", trend: "+12.1%" },
      { label: "Runway", value: "18.4 mo", trend: "+1.2 mo" },
      { label: "NPS", value: "64", trend: "+4 pts" },
    ],
  },
} as const;

type RoleKey = keyof typeof ROLE_PROJECTIONS;

/* ─── Domain grid data ──────────────────────────────────────────── */

const DOMAINS = [
  { slug: "founder", label: "Founder" },
  { slug: "sales", label: "Sales" },
  { slug: "account-success", label: "Account Success" },
  { slug: "finance", label: "Finance" },
  { slug: "marketing", label: "Marketing" },
  { slug: "engineering", label: "Engineering" },
  { slug: "product", label: "Product" },
  { slug: "revops", label: "Revenue Operations" },
  { slug: "humanresources", label: "People / HR" },
  { slug: "legal", label: "Legal" },
  { slug: "support", label: "Support" },
  { slug: "operations", label: "Operations" },
] as const;

/* ─── Main component ────────────────────────────────────────────── */

export function SpineSelfOrganizingLanding() {
  const [activeRole, setActiveRole] = useState<RoleKey>("cs");
  const lens = ROLE_PROJECTIONS[activeRole];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ─── HEADER ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/spineworkspace-logomark-woven.svg"
              alt="SpineWorkspace"
              className="w-7 h-7 rounded"
            />
            <span className="font-semibold text-foreground tracking-tight text-sm">
              SpineWorkspace
            </span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3.5 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ─── HERO ────────────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-20 md:py-28">
          <p className="text-xs font-medium text-primary tracking-wide mb-6">
            Context you own. AI you rent. Approval in between.
          </p>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-[1.1] max-w-3xl">
            The workspace that
            <br />
            organizes itself around
            <br />
            your work.
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-xl leading-relaxed">
            SpineWorkspace assembles the exact context, data, and governed actions
            you need — based on your role, your domain, and what is happening
            right now. Not a dashboard. A compiled projection of work.
          </p>

          <div className="mt-10 flex items-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Workspace
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors underline underline-offset-4"
            >
              How it works
            </a>
          </div>

          {/* Live context preview */}
          <div className="mt-14 rounded-lg border border-border bg-card p-4 max-w-md">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-foreground">
                Live context — Acme Corp
              </span>
              <span className="ml-auto text-[10px] text-muted-foreground tabular-nums">
                Enterprise · $2.4M ARR
              </span>
            </div>
            <div className="space-y-1.5 text-xs text-muted-foreground">
              <p>
                <span className="text-red-500 mr-2">●</span>
                Usage declining 34% — renewal in 37 days
              </p>
              <p>
                <span className="text-amber-500 mr-2">●</span>
                Critical support ticket open 3 days
              </p>
              <p>
                <span className="text-amber-500 mr-2">●</span>
                Invoice $48,200 — 14 days overdue
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ─── WHAT THE SPINE IS ───────────────────────────────────── */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            The Business Context Spine
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            A data fabric that holds what exists, what happened, and what
            matters — across every tool your team already uses.
          </p>
          <p className="mt-4 text-muted-foreground max-w-xl leading-relaxed">
            The Spine is not a dashboard, not a database, and not a portal. It
            is the authoritative store of business context — entities,
            relationships, signals, and evidence — through which every
            projection, every Twin proposal, and every governed action resolves.
          </p>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">
                What it holds
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>Entities — accounts, contacts, deals, invoices, features</li>
                <li>Relationships — who owns what, what depends on what</li>
                <li>Signals — KPI deviations, risk convergences, attention items</li>
                <li>Evidence — the provenance of every state and decision</li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground mb-2">
                What it does not hold
              </h3>
              <ul className="space-y-1.5 text-sm text-muted-foreground">
                <li>Provider credentials — those stay where they already work</li>
                <li>Raw source data — source systems remain authoritative</li>
                <li>Ungoverned mutations — every write passes through governance</li>
                <li>Client-supplied authority — tenant and role are resolved server-side</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ────────────────────────────────────────── */}
      <section id="how-it-works" className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            How it works
          </h2>
          <div className="space-y-10">
            {[
              {
                step: "1",
                title: "Connect",
                body: "Your existing tools keep their connections. Credentials stay with the environments that already own them. Spine discovers what you already have — MCPs, plugins, repos, cloud accounts — without taking custody.",
              },
              {
                step: "2",
                title: "Assemble",
                body: "The Spine resolves entities, relationships, signals, and evidence into continuous context. Business Context is assembled from your connected environment — not imported, not copied, not approximated.",
              },
              {
                step: "3",
                title: "Project",
                body: "The workspace organizes around your role, domain, and current Work. Same data, different views. The same entity projects differently based on who is looking and what matters now.",
              },
              {
                step: "4",
                title: "Act",
                body: "Twin proposes. Governance decides. Execution is verified. The outcome returns to the Spine as evidence, closing the loop. No action is marked complete until the provider confirms.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="grid grid-cols-[2rem_1fr] gap-4 items-start"
              >
                <span className="text-xs font-mono text-primary font-semibold pt-0.5">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground leading-relaxed max-w-xl">
                    {item.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PROJECTIONS ─────────────────────────────────────────── */}
      <section id="projections" className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            Compiled projections
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            One workspace. Different work for every role.
          </p>
          <p className="mt-3 text-muted-foreground max-w-xl">
            The same Business Context projects differently based on who is
            looking and what matters now. Here is how the same account looks
            through five lenses.
          </p>

          {/* Role tabs */}
          <div className="flex items-center gap-1 mt-8 mb-6 flex-wrap">
            {(Object.keys(ROLE_PROJECTIONS) as RoleKey[]).map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={cn(
                  "px-3 py-1.5 text-sm rounded-md transition-colors",
                  activeRole === role
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {ROLE_PROJECTIONS[role].title}
              </button>
            ))}
          </div>

          {/* Projection detail */}
          <div className="rounded-lg border border-border bg-card p-5 max-w-lg">
            <div className="flex items-center gap-2 mb-4">
              <lens.icon className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">
                {lens.title}
              </span>
              <span className="ml-auto text-[10px] text-muted-foreground">
                Compiled from Spine
              </span>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {lens.kpis.map((kpi) => (
                <div key={kpi.label} className="rounded-md bg-muted/50 p-2.5">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                    {kpi.label}
                  </p>
                  <p className="text-base font-bold text-foreground tabular-nums">
                    {kpi.value}
                  </p>
                  <p className="text-[10px] text-muted-foreground tabular-nums">
                    {kpi.trend}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 pt-3 border-t border-border text-sm">
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Context
                </span>
                <p className="text-foreground">{lens.context}</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Signal
                </span>
                <p className="text-foreground">{lens.signal}</p>
              </div>
              <div>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wide">
                  Twin suggests
                </span>
                <p className="text-primary font-medium">{lens.twin}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── DOMAINS ─────────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            Choose your domain
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            Same Spine, different projections.
          </p>
          <p className="mt-3 text-muted-foreground max-w-xl">
            Each domain has its own landing experience, its own views, and its
            own KPIs — all compiled from the same Business Context.
          </p>

          <div className="mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {DOMAINS.map((d) => (
              <Link
                key={d.slug}
                href={`/entry/${d.slug}`}
                className="text-sm text-foreground hover:text-primary hover:bg-primary/5 px-3 py-2 rounded-md transition-colors"
              >
                {d.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRUST ────────────────────────────────────────────────── */}
      <section id="trust" className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            Trust is architectural
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            We never ask for credentials in the browser.
          </p>
          <p className="mt-3 text-muted-foreground max-w-xl leading-relaxed">
            OAuth tokens and API keys stay in the backend execution environment.
            The browser only sees bounded context projections. Every mutation is
            classified by risk. Consequential actions require explicit human
            approval. No action is marked complete until the provider confirms.
          </p>

          <div className="mt-8 space-y-6">
            {[
              {
                icon: Lock,
                title: "Zero client credentials",
                desc: "The browser never sees provider tokens. Credentials stay in the execution environment that already owns them.",
              },
              {
                icon: ShieldCheck,
                title: "Policy-gated mutation",
                desc: "Every action is classified by risk. Confidence never grants authority. Consequential actions require human approval.",
              },
              {
                icon: RefreshCw,
                title: "Closed execution loop",
                desc: "No action is marked complete until the provider confirms. Expected effects are reconciled against observed state.",
              },
              {
                icon: Eye,
                title: "Full lineage",
                desc: "Every state, every decision, every execution has provenance. The Spine records what happened and why.",
              },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4 max-w-xl">
                <item.icon className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PLATFORM ────────────────────────────────────────────── */}
      <section id="platform" className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            Platform capabilities
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            One data fabric. Every operation. Governed.
          </p>
          <p className="mt-3 text-muted-foreground max-w-xl">
            The platform layer connects your ecosystem, preserves continuity, and
            coordinates governed execution through the Spine.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
            {[
              { label: "Integration Manager", desc: "Connect existing tools — credentials stay where they are" },
              { label: "Connector Marketplace", desc: "Discover and enable capabilities from your ecosystem" },
              { label: "Capability Manager", desc: "Govern execution paths — host, managed, or IW-native" },
              { label: "MCP Pool", desc: "Route tool calls through governed MCP servers" },
              { label: "AI Models", desc: "Model gateway with provider routing and cost tracking" },
              { label: "Knowledge", desc: "Organizational knowledge with search and governance" },
              { label: "Memory & Continuity", desc: "Cross-session context that survives disconnects" },
              { label: "Governance", desc: "Policy enforcement, approval workflows, and audit trails" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-start gap-3 py-2 border-b border-border/50"
              >
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ──────────────────────────────────────────────── */}
      <section id="pricing" className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold text-primary tracking-wide mb-4">
            Pricing
          </h2>
          <p className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            Start with one domain. Scale to the whole enterprise.
          </p>
          <p className="mt-3 text-muted-foreground max-w-xl">
            Every plan includes the full Spine. Add domains as you grow.
          </p>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "Starter",
                desc: "Team Workspace",
                price: "Free",
                period: "trial",
                features: [
                  "Up to 15 team members",
                  "5 Core Connectors",
                  "Daily Brief & Signal Sweeps",
                  "Twin — prepares, proposes, waits for approval",
                ],
                cta: "Start Free Trial",
                highlighted: false,
              },
              {
                name: "Growth",
                desc: "Cross-Functional",
                price: "$49",
                period: "per user/mo",
                features: [
                  "Up to 50 team members",
                  "Unlimited Connectors & Webhooks",
                  "Every domain projection",
                  "Human approval gates",
                  "Provider Reconciliation Audit Logs",
                ],
                cta: "Start Growth Plan",
                highlighted: true,
              },
              {
                name: "Enterprise",
                desc: "Continuity Substrate",
                price: "Custom",
                period: "",
                features: [
                  "Unlimited seats & tenants",
                  "Custom MCP pools",
                  "Self-hosted gateways",
                  "Dedicated support & SLA",
                ],
                cta: "Contact Enterprise",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={cn(
                  "rounded-lg border p-5 flex flex-col",
                  plan.highlighted
                    ? "border-primary bg-card shadow-sm"
                    : "border-border bg-card"
                )}
              >
                {plan.highlighted && (
                  <span className="text-[10px] font-semibold text-primary uppercase tracking-wide mb-2">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-semibold text-foreground">
                  {plan.name}
                </h3>
                <p className="text-xs text-muted-foreground mb-4">
                  {plan.desc}
                </p>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-foreground tabular-nums">
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="text-sm text-muted-foreground ml-1">
                      /{plan.period}
                    </span>
                  )}
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-muted-foreground"
                    >
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition-colors",
                    plan.highlighted
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-border text-foreground hover:bg-muted/50"
                  )}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ──────────────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-tight max-w-2xl">
            Your tools already contain the work.
          </h2>
          <p className="mt-3 text-muted-foreground max-w-xl">
            SpineWorkspace turns it into a self-organizing operational
            environment — governed, connected, and always your context.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 mt-6 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Start Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/spineworkspace-logomark-woven.svg"
                alt="SpineWorkspace"
                className="w-5 h-5 rounded"
              />
              <span className="text-xs text-muted-foreground">
                © 2026 IntegrateWise Inc.
              </span>
            </div>
            <span className="text-xs text-muted-foreground">
              Context you own. AI you rent. Approval in between.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
