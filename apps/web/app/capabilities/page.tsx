import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Brain,
  Network,
  Layers3,
  ShieldCheck,
  Zap,
  RadioTower,
  Search,
  GitBranch,
  Bot,
  Key,
  BarChart3,
  Webhook,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Capabilities | SpineWorkspace by IntegrateWise",
  description:
    "The full capability fabric behind SpineWorkspace — from the Spine Network to governed AI execution.",
};

const CAPABILITY_GROUPS = [
  {
    label: "Intelligence Layer",
    description: "The cognitive core that understands your business.",
    capabilities: [
      {
        icon: Brain,
        name: "Spine Network",
        description:
          "A continuously evolving operational memory that captures every decision, action, and signal across your organization. The Spine is the source of truth.",
        tier: "All plans",
      },
      {
        icon: Bot,
        name: "Twin",
        description:
          "Your contextual AI coworker — grounded in your context, history, and intent. The Twin prepares and proposes; you decide.",
        tier: "All plans",
      },
      {
        icon: RadioTower,
        name: "Governed Action Flow",
        description:
          "Signals become decisions, and decisions become governed actions. Every step — from signal to governed action — is structured into the work, with approval where it matters.",
        tier: "Growth+",
      },
    ],
  },
  {
    label: "Integration Fabric",
    description: "Connect every tool. Govern every action.",
    capabilities: [
      {
        icon: Network,
        name: "Universal Connectors",
        description:
          "Pre-built integrations across CRM, ERP, support, HR, finance, and communication tools. Each connector is entity-aware, not field-mapped.",
        tier: "All plans",
      },
      {
        icon: Webhook,
        name: "Webhook Orchestration",
        description:
          "Real-time event ingestion and transformation from any source. Webhooks flow into the Spine and are immediately available for Twin reasoning.",
        tier: "Growth+",
      },
      {
        icon: GitBranch,
        name: "Pipeline Builder",
        description:
          "Visual data pipelines that compose entity projections from multiple sources. No ETL required — the Spine handles canonical resolution.",
        tier: "Enterprise",
      },
    ],
  },
  {
    label: "Governance & Trust",
    description: "Every action governed. Every decision auditable.",
    capabilities: [
      {
        icon: ShieldCheck,
        name: "Human Approval Gates",
        description:
          "Every consequential action requires explicit human authorization. No AI writes to external systems without an approval record.",
        tier: "All plans",
      },
      {
        icon: Key,
        name: "Role-Based Access Control",
        description:
          "Capability-level permissions ensure every user sees exactly what they need. Department, role, and entity-level access controls built in.",
        tier: "All plans",
      },
      {
        icon: BarChart3,
        name: "Audit & Observability",
        description:
          "Full audit history of every Twin action, connector sync, and approval decision. Compliance-ready from day one.",
        tier: "Growth+",
      },
    ],
  },
  {
    label: "Execution Layer",
    description: "From decision to action, with full continuity.",
    capabilities: [
      {
        icon: Zap,
        name: "Governed Automation",
        description:
          "Automate repetitive actions with Spine-backed context. Every automation has an evidence trail and can be paused by governance rules.",
        tier: "Growth+",
      },
      {
        icon: Layers3,
        name: "Entity Projections",
        description:
          "Any entity — Account, Deal, Task, Person — projected as a table, board, calendar, dashboard, canvas, or feed. One model, infinite surfaces.",
        tier: "All plans",
      },
      {
        icon: Search,
        name: "Semantic Search",
        description:
          "Search across every entity, every connector, and every document using natural language. Results are ranked by operational relevance.",
        tier: "Growth+",
      },
    ],
  },
];

const TIERS = ["All plans", "Growth+", "Enterprise"];

export default function CapabilitiesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-base tracking-tight">
            SpineWorkspace
            <span className="text-muted-foreground font-normal text-sm ml-2">by IntegrateWise</span>
          </Link>
          <div className="hidden lg:flex items-center gap-6 text-sm">
            <Link
              href="/#product"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Product
            </Link>
            <Link
              href="/#how-it-works"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              How It Works
            </Link>
            <Link
              href="/platform"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Platform
            </Link>
            <Link
              href="/workbenches"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Solutions
            </Link>
            <Link href="/capabilities" className="text-foreground font-medium">
              Integrations
            </Link>
            <Link
              href="/pricing"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Pricing
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/sign-in">Sign In</Link>
            </Button>
            <Button
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
              asChild
            >
              <Link href="/sign-up">Activate Workspace</Link>
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="py-20 border-b border-border">
        <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
          <p className="text-sm font-semibold text-primary uppercase tracking-wider">
            The capability fabric
          </p>
          <h1 className="text-5xl font-bold tracking-tight text-balance">
            Everything your organization needs to operate with intelligence.
          </h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            SpineWorkspace is not a point solution. It is the operating layer that makes every tool,
            every team, and every decision continuous.
          </p>
        </div>
      </section>

      {/* Tier legend */}
      <section className="py-6 border-b border-border bg-muted/20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            {TIERS.map((tier) => (
              <div key={tier} className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-primary" />
                <span className="font-medium">{tier}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Capability groups */}
      <div className="max-w-6xl mx-auto px-6 py-16 space-y-20">
        {CAPABILITY_GROUPS.map((group) => (
          <section key={group.label} className="space-y-8">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold">{group.label}</h2>
              <p className="text-muted-foreground">{group.description}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {group.capabilities.map((cap) => {
                const Icon = cap.icon;
                return (
                  <Card
                    key={cap.name}
                    className="p-6 space-y-4 border-border hover:border-primary/40 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <Badge
                        variant={
                          cap.tier === "All plans"
                            ? "default"
                            : cap.tier === "Growth+"
                              ? "secondary"
                              : "outline"
                        }
                        className="text-xs"
                      >
                        {cap.tier}
                      </Badge>
                    </div>
                    <div>
                      <h3 className="font-semibold">{cap.name}</h3>
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                        {cap.description}
                      </p>
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* CTA */}
      <section className="py-20 border-t border-border bg-muted/20">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to see the full capability fabric?</h2>
          <p className="text-muted-foreground text-lg">
            Connect once. Every capability activates from the same Spine.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/sign-up">
                Start Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/pricing">View Pricing</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
