import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  TrendingUp,
  Briefcase,
  MessageSquare,
  Settings,
  Code,
  Zap,
  AlertCircle,
  UserCheck,
  DollarSign,
  Shield,
  Users2,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Workbenches | IntegrateWise",
  description:
    "Twelve department-specific operating environments, each powered by a shared Spine Network and AI Twin.",
};

const WORKBENCHES = [
  {
    icon: Users,
    label: "Founder",
    description: "Company-wide intelligence, strategy execution, and board-ready decisions.",
    entities: ["Vision", "OKRs", "Board Updates", "Cap Table"],
    color: "from-violet-500/10 to-indigo-500/10",
  },
  {
    icon: TrendingUp,
    label: "Sales",
    description: "Pipeline intelligence, deal coaching, and revenue continuity from CRM to close.",
    entities: ["Pipeline", "Deals", "Contacts", "Forecasts"],
    color: "from-blue-500/10 to-cyan-500/10",
  },
  {
    icon: Briefcase,
    label: "Marketing",
    description: "Campaign execution, content governance, and brand consistency at scale.",
    entities: ["Campaigns", "Content", "Leads", "Attribution"],
    color: "from-pink-500/10 to-rose-500/10",
  },
  {
    icon: Users2,
    label: "Account Success",
    description: "Customer health scoring, renewal forecasting, and expansion playbooks.",
    entities: ["Accounts", "Health Scores", "Renewals", "NPS"],
    color: "from-emerald-500/10 to-teal-500/10",
  },
  {
    icon: MessageSquare,
    label: "Support",
    description: "Ticket intelligence, escalation routing, and resolution continuity.",
    entities: ["Tickets", "Escalations", "SLAs", "Knowledge"],
    color: "from-amber-500/10 to-orange-500/10",
  },
  {
    icon: Settings,
    label: "Product",
    description: "Roadmap prioritization, feedback loops, and feature delivery tracking.",
    entities: ["Roadmap", "Features", "Feedback", "Releases"],
    color: "from-sky-500/10 to-blue-500/10",
  },
  {
    icon: Code,
    label: "Engineering",
    description: "Sprint intelligence, incident management, and technical continuity.",
    entities: ["Sprints", "Incidents", "PRs", "Deployments"],
    color: "from-slate-500/10 to-zinc-500/10",
  },
  {
    icon: Zap,
    label: "Operations",
    description: "Process automation, vendor coordination, and operational excellence.",
    entities: ["Processes", "Vendors", "SLAs", "Workflows"],
    color: "from-yellow-500/10 to-amber-500/10",
  },
  {
    icon: AlertCircle,
    label: "Finance",
    description: "Revenue recognition, spend governance, and financial continuity.",
    entities: ["Revenue", "Invoices", "Budget", "Forecasts"],
    color: "from-green-500/10 to-emerald-500/10",
  },
  {
    icon: UserCheck,
    label: "HR",
    description: "Headcount planning, performance cycles, and people continuity.",
    entities: ["Headcount", "Reviews", "Hiring", "Culture"],
    color: "from-purple-500/10 to-violet-500/10",
  },
  {
    icon: DollarSign,
    label: "Procurement",
    description: "Vendor intelligence, contract governance, and spend optimization.",
    entities: ["Vendors", "Contracts", "POs", "Spend"],
    color: "from-teal-500/10 to-cyan-500/10",
  },
  {
    icon: Shield,
    label: "Governance",
    description: "Policy enforcement, audit readiness, and compliance continuity.",
    entities: ["Policies", "Audits", "Approvals", "Risk"],
    color: "from-red-500/10 to-rose-500/10",
  },
];

const CAPABILITIES = [
  "AI Twin with full context",
  "OODA-loop execution",
  "Human approval gates",
  "Cross-system connectors",
  "Entity-level projections",
  "Governed automation",
];

export default function WorkbenchesPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="font-bold text-base tracking-tight">
            IntegrateWise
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
              Spine Network
            </Link>
            <Link href="/workbenches" className="text-foreground font-medium">
              Solutions
            </Link>
            <Link
              href="/capabilities"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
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
            One platform. Twelve workbenches.
          </p>
          <h1 className="text-5xl font-bold tracking-tight text-balance">
            Every department. One operating layer.
          </h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            Each workbench is a department-specific environment powered by a shared Spine Network,
            AI Twin, and governance layer. One source of truth. Twelve operational surfaces.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/sign-up">
                Start Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/workbench">View Live Demo</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Capabilities banner */}
      <section className="py-6 border-b border-border bg-muted/30">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
            {CAPABILITIES.map((cap) => (
              <div key={cap} className="flex items-center gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-4 w-4 text-primary flex-shrink-0" />
                <span>{cap}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Workbench grid */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORKBENCHES.map((wb) => {
              const Icon = wb.icon;
              return (
                <Card
                  key={wb.label}
                  className={`p-6 space-y-4 border-border hover:border-primary/40 transition-colors bg-gradient-to-br ${wb.color} hover:shadow-sm`}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      12 workbenches
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{wb.label}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {wb.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {wb.entities.map((entity) => (
                      <span
                        key={entity}
                        className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-background border border-border text-muted-foreground"
                      >
                        {entity}
                      </span>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border bg-muted/20">
        <div className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <h2 className="text-3xl font-bold">Your language. Your business. One Twin.</h2>
          <p className="text-muted-foreground text-lg">
            Every workbench shares the same Spine. Connect once. Operate everywhere.
          </p>
          <Button size="lg" asChild>
            <Link href="/sign-up">
              Start your free trial <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
