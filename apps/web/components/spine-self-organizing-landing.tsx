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
  ExternalLink,
  Zap,
  Lock,
  RefreshCw,
  Globe,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function SpineSelfOrganizingLanding() {
  const [activeRole, setActiveRole] = useState<
    "sales" | "cs" | "finance" | "engineering" | "executive"
  >("cs");

  const roleProjections = {
    sales: {
      title: "Sales",
      icon: TrendingUp,
      signal: "Deal stalled 8 days in Legal Review",
      context: "Acme Corp · $180k Expansion · Decision Maker: CPO",
      twin: "Draft commercial concession for VP Sales review",
    },
    cs: {
      title: "Customer Success",
      icon: Users,
      signal: "3 converging risk signals: usage -34%, critical ticket, overdue invoice",
      context: "Acme Corp · $2.4M ARR · Renewal in 37 days",
      twin: "Prepare Executive Recovery Brief",
    },
    finance: {
      title: "Finance",
      icon: Target,
      signal: "Invoice $48,200 is 14 days past due",
      context: "Acme Corp · Net 30 · $2.4M ACV",
      twin: "Draft accounts receivable reminder with payment link",
    },
    engineering: {
      title: "Engineering",
      icon: Zap,
      signal: "Rate limit warnings on batch ingestion API",
      context: "Acme Corp · P99: 142ms · 1 P1 Bug",
      twin: "Link Sentry trace with Zendesk #40291 for triage",
    },
    executive: {
      title: "Executive",
      icon: ShieldCheck,
      signal: "Account health at risk 37 days before $2.4M renewal",
      context: "Acme Corp · Strategic Account · High Priority",
      twin: "Generate CEO-to-CEO touchpoint email",
    },
  };

  const lens = roleProjections[activeRole];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">S</span>
            </div>
            <div>
              <span className="font-semibold text-foreground tracking-tight">SpineWorkspace</span>
              <span className="text-xs text-muted-foreground ml-2 hidden sm:inline">by IntegrateWise</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm">
            <a href="#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
              How It Works
            </a>
            <a href="#projections" className="text-muted-foreground hover:text-foreground transition-colors">
              Projections
            </a>
            <a href="#trust" className="text-muted-foreground hover:text-foreground transition-colors">
              Security
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/onboarding"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Start Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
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
              href="/onboarding"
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
        </div>
      </section>

      {/* Business Context Hierarchy */}
      <section className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground text-center mb-10">
            Business Context is the center
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { icon: Target, label: "What Matters", desc: "Goals · Objectives · Priorities", color: "text-primary" },
              { icon: TrendingUp, label: "Why It Matters", desc: "KPIs · Targets · Impact", color: "text-emerald-600" },
              { icon: Activity, label: "Current State", desc: "Canonical business state", color: "text-blue-600" },
              { icon: AlertTriangle, label: "Attention", desc: "Signals · Risks · Deviations", color: "text-amber-600" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-border bg-card p-5 text-center"
              >
                <item.icon className={cn("w-6 h-6 mx-auto mb-3", item.color)} />
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted-foreground">
            <span>↓</span>
            <span>Work</span>
            <span>·</span>
            <span>Contextual Twin</span>
            <span>·</span>
            <span>Evidence</span>
            <span>·</span>
            <span>Source</span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">
            From connected systems to governed action.
          </h2>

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
                  <span className="text-xs font-mono text-primary">{item.step}</span>
                  <item.icon className="w-5 h-5 text-muted-foreground" />
                </div>
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Self-Organizing Projections */}
      <section id="projections" className="border-b border-border bg-muted/30">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center">
            One workspace. Different work for every role.
          </h2>
          <p className="text-sm text-muted-foreground text-center mt-2 mb-10">
            The same entity projects differently based on who is looking and what matters now.
          </p>

          {/* Role tabs */}
          <div className="flex items-center justify-center gap-1 mb-8">
            {(Object.keys(roleProjections) as Array<keyof typeof roleProjections>).map((role) => (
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
                {roleProjections[role].title}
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

            <div className="space-y-3">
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

      {/* Trust */}
      <section id="trust" className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-bold text-foreground text-center mb-12">
            Trust is architectural.
          </h2>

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
                <item.icon className="w-6 h-6 text-primary" />
                <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-b border-border bg-primary/5">
        <div className="max-w-2xl mx-auto px-6 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">
            Your tools already contain the work.
          </h2>
          <p className="text-muted-foreground mb-8">
            SpineWorkspace turns it into a self-organizing operational environment.
          </p>
          <Link
            href="/onboarding"
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors shadow-sm"
          >
            Start Workspace
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="max-w-7xl mx-auto px-6 py-8 flex items-center justify-between text-xs text-muted-foreground">
          <span>SpineWorkspace by IntegrateWise</span>
          <span>Context you own. AI you rent. Approval in between.</span>
        </div>
      </footer>
    </div>
  );
}

function AlertTriangle(props: React.SVGProps<SVGSVGElement> & { className?: string }) {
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
