import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  TrendingUp,
  Briefcase,
  Settings,
  Code,
  Users2,
  ArrowRight,
  CheckCircle,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Workbenches | SpineWorkspace by IntegrateWise",
  description:
    "One Workbench, projected for every role — Sales, Customer Success, Marketing, Product, Engineering, Leadership — over one shared Spine.",
};

const ROLES = [
  {
    icon: TrendingUp,
    label: "Sales",
    description: "Pipeline, accounts, opportunities, stakeholders and next actions.",
    entities: ["Pipeline", "Deals", "Contacts", "Forecasts"],
    color: "from-blue-500/10 to-cyan-500/10",
  },
  {
    icon: Users2,
    label: "Customer Success",
    description: "Customer health, risks, engagement, renewals and follow-through.",
    entities: ["Accounts", "Health Scores", "Renewals", "NPS"],
    color: "from-emerald-500/10 to-teal-500/10",
  },
  {
    icon: Briefcase,
    label: "Marketing",
    description: "Campaigns, content, launches, customer language and market signals.",
    entities: ["Campaigns", "Content", "Leads", "Attribution"],
    color: "from-pink-500/10 to-rose-500/10",
  },
  {
    icon: Settings,
    label: "Product",
    description: "Customer feedback, product work, decisions, priorities and outcomes.",
    entities: ["Roadmap", "Feedback", "Priorities", "Releases"],
    color: "from-sky-500/10 to-blue-500/10",
  },
  {
    icon: Code,
    label: "Engineering",
    description: "Technical work, incidents, changes, dependencies and operational state.",
    entities: ["Sprints", "Incidents", "PRs", "Deployments"],
    color: "from-slate-500/10 to-zinc-500/10",
  },
  {
    icon: Users,
    label: "Leadership",
    description: "Goals, priorities, risks, decisions and organizational performance.",
    entities: ["Objectives", "KPIs", "Risks", "Decisions"],
    color: "from-violet-500/10 to-indigo-500/10",
  },
];

const CAPABILITIES = [
  "Twin with full context",
  "Governed execution",
  "Human approval gates",
  "Cross-system connectors",
  "Role-level projections",
  "Continuous context",
];

export default function WorkbenchesPage() {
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
            One Workbench. Projected for every role.
          </p>
          <h1 className="text-5xl font-bold tracking-tight text-balance">
            Built for how organizations actually work.
          </h1>
          <p className="text-xl text-muted-foreground text-balance max-w-2xl mx-auto">
            SpineWorkspace adapts across functions and roles without creating a separate product for
            every department. The role changes the perspective. The underlying context remains
            connected over one shared Spine Network and governance layer.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/sign-up">
                Start Free <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="/#self-organizing">View Live Demo</Link>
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
            {ROLES.map((role) => {
              const Icon = role.icon;
              return (
                <Card
                  key={role.label}
                  className={`p-6 space-y-4 border-border hover:border-primary/40 transition-colors bg-gradient-to-br ${role.color} hover:shadow-sm`}
                >
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-xl bg-background border border-border flex items-center justify-center">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      Role projection
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{role.label}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {role.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {role.entities.map((entity) => (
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
