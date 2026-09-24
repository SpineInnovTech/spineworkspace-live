"use client";

/**
 * SpineWorkspace Landing Page — Salesforce blue + white design system.
 *
 * Design: @integratewise/design-system tokens (light, Salesforce blue primary).
 * Flow: Landing → /onboarding (auth + host connection + workspace setup).
 * Canon: ADR-2026-09-24-01 — Business Context is the center.
 */

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Activity,
  FileText,
  Bot,
  Zap,
  Lock,
  RefreshCw,
  Globe,
  Users,
  BarChart3,
  Workflow,
  Database,
  Eye,
  GitBranch,
  Mail,
  Calendar,
  MessageSquare,
  Phone,
  FileStack,
  Bell,
  Settings,
  CreditCard,
  Building2,
  UserCog,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── Role projection data ──────────────────────────────────────── */

const ROLE_PROJECTIONS = {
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

/* ─── Main component ────────────────────────────────────────────── */

export function SpineSelfOrganizingLanding() {
  const [activeRole, setActiveRole] = useState<RoleKey>("cs");
  const lens = ROLE_PROJECTIONS[activeRole];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* ─── HEADER ──────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">S</span>
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-foreground tracking-tight text-sm leading-none">
                SpineWorkspace
              </span>
              <span className="text-[10px] text-muted-foreground leading-none mt-0.5">
                by IntegrateWise
              </span>
            </div>
          </Link>

          {/* Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {[
              { label: "Platform", href: "#platform" },
              { label: "Solutions", href: "#projections" },
              { label: "Security", href: "#trust" },
              { label: "Pricing", href: "#pricing" },
              { label: "Docs", href: "/docs" },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-muted/50"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors hidden sm:inline"
            >
              Sign In
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* ─── HERO ────────────────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-20 md:py-28 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs text-primary mb-6">
            <Sparkles className="w-3 h-3" />
            Context you own. AI you rent. Approval in between.
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground leading-tight">
            The workspace that organizes itself
            <br />
            <span className="text-primary">around your work.</span>
          </h1>

          <p className="mt-6 text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            SpineWorkspace assembles the exact context, data, and governed actions
            you need — based on your role, your domain, and what is happening right now.
            Not a dashboard. A compiled projection of work.
          </p>

          <div className="mt-10 flex items-center justify-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
            >
              Start Workspace
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium text-foreground hover:bg-muted/50 transition-colors"
            >
              See How It Works
            </a>
          </div>

          {/* Live preview hint */}
          <div className="mt-12 rounded-xl border border-border bg-card p-4 max-w-lg mx-auto text-left">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-xs font-medium text-foreground">Live Context — Acme Corp</span>
              <span className="ml-auto text-[10px] text-muted-foreground">Enterprise · $2.4M ARR</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                <span className="text-foreground">Usage declining 34% — renewal in 37 days</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span className="text-foreground">Critical support ticket open 3 days</span>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span className="text-foreground">Invoice $48,200 — 14 days overdue</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── BUSINESS CONTEXT HIERARCHY ──────────────────────────── */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground text-center mb-3">
            Business Context is the center
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-10 max-w-xl mx-auto">
            Every surface in SpineWorkspace follows this hierarchy. Not files. Not chats. Context.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: Target, label: "What Matters", desc: "Goals · Objectives · Priorities", color: "text-primary", bg: "bg-primary/5" },
              { icon: TrendingUp, label: "Why It Matters", desc: "KPIs · Targets · Impact", color: "text-emerald-600", bg: "bg-emerald-500/5" },
              { icon: Activity, label: "Current State", desc: "Canonical business state", color: "text-blue-600", bg: "bg-blue-500/5" },
              { icon: AlertTriangleIcon, label: "Attention", desc: "Signals · Risks · Deviations", color: "text-amber-600", bg: "bg-amber-500/5" },
            ].map((item) => (
              <div
                key={item.label}
                className={cn("rounded-lg border border-border bg-card p-5 text-center", item.bg)}
              >
                <item.icon className={cn("w-6 h-6 mx-auto mb-3", item.color)} />
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 mt-6 text-xs text-muted-foreground">
            {["Work", "Contextual Twin", "Evidence", "Source"].map((item, i) => (
              <span key={item} className="flex items-center gap-3">
                {i > 0 && <span>·</span>}
                <span>{item}</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS ────────────────────────────────────────── */}
      <section id="how-it-works" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            From connected systems to governed action.
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-12 max-w-xl mx-auto">
            Your existing tools keep their connections. SpineWorkspace discovers, unifies, and governs.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                step: "01",
                title: "Connect",
                desc: "Connect your existing tools. Credentials stay with the environments that already own them.",
                icon: Globe,
              },
              {
                step: "02",
                title: "Assemble",
                desc: "The Spine resolves entities, relationships, signals, and evidence into continuous context.",
                icon: Sparkles,
              },
              {
                step: "03",
                title: "Project",
                desc: "The workspace organizes around your role, domain, and current Work. Same data, different views.",
                icon: FileText,
              },
              {
                step: "04",
                title: "Act",
                desc: "Twin proposes. Governance decides. Execution is verified. The outcome returns to Spine.",
                icon: ShieldCheck,
              },
            ].map((item) => (
              <div key={item.step} className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-primary font-semibold">{item.step}</span>
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CHOOSE YOUR DOMAIN ──────────────────────────────────────── */}
      <section className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            Choose how you work
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-10 max-w-xl mx-auto">
            Each domain has its own landing experience. Same Workbench, same Spine, different projections.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {[
              { slug: "account-success", label: "Account Success", icon: "🤝" },
              { slug: "sales", label: "Sales", icon: "💼" },
              { slug: "finance", label: "Finance", icon: "💳" },
              { slug: "businessops", label: "Business Operations", icon: "⚙️" },
              { slug: "revops", label: "Revenue Operations", icon: "📊" },
              { slug: "marketing", label: "Marketing", icon: "📢" },
              { slug: "productengineering", label: "Product & Engineering", icon: "🛠" },
              { slug: "service", label: "Service & Support", icon: "🎧" },
              { slug: "humanresources", label: "People / HR", icon: "👥" },
              { slug: "legal", label: "Legal", icon: "⚖️" },
              { slug: "founderops", label: "Founder Ops", icon: "🎯" },
              { slug: "ops", label: "Operations", icon: "🔧" },
              { slug: "personal", label: "Personal", icon: "🧠" },
            ].map((d) => (
              <Link
                key={d.slug}
                href={`/entry/${d.slug}`}
                className="flex items-center gap-3 rounded-lg border border-border bg-card p-4 hover:border-primary/30 hover:bg-primary/5 transition-colors"
              >
                <span className="text-lg">{d.icon}</span>
                <span className="text-sm font-medium text-foreground">{d.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PLATFORM ────────────────────────────────────────────── */}
      <section id="platform" className="border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            One Spine. Every operation. Governed.
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-12 max-w-xl mx-auto">
            The platform layer connects your ecosystem, preserves continuity, and coordinates governed execution.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[
              { icon: GitBranch, label: "Integration Manager", desc: "Connect existing tools" },
              { icon: Globe, label: "Connector Marketplace", desc: "Discover capabilities" },
              { icon: Zap, label: "Activation Hub", desc: "Enable connections" },
              { icon: Layers, label: "Capability Manager", desc: "Govern execution paths" },
              { icon: Database, label: "MCP Pool", desc: "Route tool calls" },
              { icon: Bot, label: "AI Models", desc: "Model gateway" },
              { icon: FileStack, label: "Knowledge", desc: "Organizational knowledge" },
              { icon: RefreshCw, label: "Memory & Continuity", desc: "Cross-session context" },
              { icon: Workflow, label: "Automation", desc: "Governed workflows" },
              { icon: GitBranch, label: "Pipelines", desc: "Data ingestion" },
              { icon: ShieldCheck, label: "Governance", desc: "Policy and approval" },
              { icon: Eye, label: "Observability", desc: "Traces and health" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-border bg-card p-4 hover:border-primary/30 transition-colors"
              >
                <item.icon className="w-5 h-5 text-primary mb-2" />
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SELF-ORGANIZING PROJECTIONS ─────────────────────────── */}
      <section id="projections" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center">
            One workspace. Different work for every role.
          </h2>
          <p className="text-sm text-muted-foreground text-center mt-2 mb-10">
            The same entity projects differently based on who is looking and what matters now.
          </p>

          {/* Role tabs */}
          <div className="flex items-center justify-center gap-1 mb-8 flex-wrap">
            {(Object.keys(ROLE_PROJECTIONS) as RoleKey[]).map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(role)}
                className={cn(
                  "px-4 py-2 text-sm rounded-lg transition-colors",
                  activeRole === role
                    ? "bg-primary text-primary-foreground font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                {ROLE_PROJECTIONS[role].title}
              </button>
            ))}
          </div>

          {/* Projection card */}
          <div className="rounded-xl border border-border bg-card p-6 max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-4">
              <lens.icon className="w-4 h-4 text-primary" />
              <span className="text-sm font-semibold text-foreground">{lens.title} Lens</span>
              <span className="ml-auto text-xs text-muted-foreground">Compiled from Spine</span>
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-3 gap-3 mb-4">
              {lens.kpis.map((kpi) => (
                <div key={kpi.label} className="rounded-lg bg-muted/50 p-3 text-center">
                  <p className="text-xs text-muted-foreground">{kpi.label}</p>
                  <p className="text-lg font-bold text-foreground">{kpi.value}</p>
                  <p className="text-[10px] text-muted-foreground">{kpi.trend}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3 pt-3 border-t border-border">
              <div>
                <p className="text-xs text-muted-foreground">Context</p>
                <p className="text-sm font-medium text-foreground">{lens.context}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Active Signal</p>
                <p className="text-sm text-foreground">{lens.signal}</p>
              </div>
              <div className="pt-3 border-t border-border">
                <p className="text-xs text-muted-foreground">Twin suggests</p>
                <p className="text-sm font-medium text-primary">{lens.twin}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TRUST ────────────────────────────────────────────────── */}
      <section id="trust" className="border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            Trust is architectural.
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-12 max-w-xl mx-auto">
            We never ask for credentials in the browser, never execute without verification, and provide end-to-end lineage.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: Lock,
                title: "Zero Client Credentials",
                desc: "OAuth tokens and API keys stay in the backend execution environment. The browser only sees bounded context projections.",
              },
              {
                icon: ShieldCheck,
                title: "Policy-Gated Mutation",
                desc: "Every action is classified by risk. Consequential actions require explicit human approval. Confidence never grants authority.",
              },
              {
                icon: RefreshCw,
                title: "Closed Execution Loop",
                desc: "No action is marked complete until the provider confirms. Expected effects are reconciled against observed state.",
              },
            ].map((item) => (
              <div key={item.title} className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── PRICING ──────────────────────────────────────────────── */}
      <section id="pricing" className="border-b border-border">
        <div className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-3">
            Start with one domain. Scale to the whole enterprise.
          </h2>
          <p className="text-center text-muted-foreground text-sm mb-12">
            Every plan includes the full Spine. Add domains as you grow.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                  "rounded-xl border p-6 flex flex-col",
                  plan.highlighted
                    ? "border-primary bg-primary/5 shadow-sm"
                    : "border-border bg-card"
                )}
              >
                {plan.highlighted && (
                  <span className="text-[10px] font-semibold text-primary uppercase tracking-wider mb-2">
                    Most Popular
                  </span>
                )}
                <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                <p className="text-xs text-muted-foreground mb-4">{plan.desc}</p>
                <div className="mb-6">
                  <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                  {plan.period && (
                    <span className="text-sm text-muted-foreground ml-1">/{plan.period}</span>
                  )}
                </div>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={cn(
                    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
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
      <section className="border-b border-border bg-primary/5">
        <div className="max-w-2xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Your tools already contain the work.
          </h2>
          <p className="text-muted-foreground mb-8">
            SpineWorkspace turns it into a self-organizing operational environment.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            Start Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────────────────── */}
      <footer className="border-t border-border bg-muted/30">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            {/* Product */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Product
              </h4>
              <ul className="space-y-2.5">
                {["Platform", "Solutions", "Pricing", "Changelog", "Documentation"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Solutions */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Solutions
              </h4>
              <ul className="space-y-2.5">
                {["Sales", "Customer Success", "Finance", "Engineering", "Executive"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Company
              </h4>
              <ul className="space-y-2.5">
                {["About", "Blog", "Careers", "Contact", "Security"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                Legal
              </h4>
              <ul className="space-y-2.5">
                {["Privacy Policy", "Terms of Service", "Cookie Policy", "DPA"].map((item) => (
                  <li key={item}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="pt-8 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
                <span className="text-[10px] font-bold text-primary-foreground">S</span>
              </div>
              <span className="text-xs text-muted-foreground">
                © 2026 IntegrateWise Inc. All rights reserved.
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

/* ─── Inline icon (lucide doesn't export AlertTriangle with that name) ── */

function AlertTriangleIcon(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" />
      <path d="M12 17h.01" />
    </svg>
  );
}
