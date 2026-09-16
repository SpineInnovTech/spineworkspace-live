import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ArrowRight, Minus } from "lucide-react";

export const metadata: Metadata = {
  title: "Pricing | SpineWorkspace by IntegrateWise",
  description:
    "Start free. Connect your ecosystem, and let SpineWorkspace assemble the exact context, data, and governed actions your work needs.",
};

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    description: "Connect your first application and activate your Workbench.",
    cta: "Activate Workspace",
    ctaHref: "/sign-up",
    highlight: false,
    features: [
      "1 connected application",
      "Adaptive Workbench",
      "Twin (read-only context)",
      "Basic Triage",
      "Home, My Work, Communication views",
      "Community support",
    ],
    missing: [
      "Governed execution",
      "Approval gates",
      "Spine Network distribution",
      "Governed automation",
      "Audit trail",
    ],
  },
  {
    name: "Growth",
    price: "$49",
    period: "/seat/mo",
    description: "Assign the heavy lifting. Govern every action.",
    cta: "Start Free Trial",
    ctaHref: "/sign-up",
    highlight: true,
    badge: "Most popular",
    features: [
      "Up to 10 connected applications",
      "Full Adaptive Workbench",
      "Twin with governed execution",
      "Full Triage Agent",
      "All Workbench views",
      "Human approval gates",
      "Governed automation",
      "Audit trail (90 days)",
      "Role-based access control",
      "Email and chat support",
    ],
    missing: [
      "Spine Network distribution",
      "Enterprise governance",
      "Custom data scopes",
      "Dedicated support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Deploy the Spine Network across your entire organization.",
    cta: "Talk to Us",
    ctaHref: "/sign-up",
    highlight: false,
    features: [
      "Unlimited connected applications",
      "Full Adaptive Workbench",
      "Twin with governed execution",
      "Full Triage Agent",
      "All Workbench views",
      "Human approval gates",
      "Governed automation",
      "Audit trail (unlimited)",
      "Role-based access control",
      "Spine Network distribution",
      "ChatGPT, Claude, Gemini, MCP clients",
      "Custom data scopes and write permissions",
      "Memory promotion controls",
      "Execution authority policies",
      "Revocation and disconnection controls",
      "SSO and SCIM provisioning",
      "Dedicated success support",
      "SLA",
    ],
    missing: [],
  },
];

const FAQ = [
  {
    q: "What does 'connected application' mean?",
    a: "A connected application is any tool your team already has access to — CRM, email, calendar, support, finance, development tools, and more. SpineWorkspace discovers the information and actions available across those approved tools; it does not take ownership of your connections. Existing eligible connections are reused across Workbench, Twin, and automation capabilities.",
  },
  {
    q: "Can I upgrade or downgrade at any time?",
    a: "Yes. Plans are flexible. Upgrading takes effect immediately. Downgrading takes effect at the end of the current billing cycle.",
  },
  {
    q: "What is the Spine Network distribution?",
    a: "Spine Network distribution lets you connect your organizational context to AI environments you already use — ChatGPT, Claude, Gemini, Vercel, GitHub, Notion, Coda, and compatible MCP clients. Every channel connects to the same governed Spine Network.",
  },
  {
    q: "Does the Twin execute actions without my approval?",
    a: "No. Workspace policies determine which actions can run automatically and which require explicit human approval. The Twin always operates within the boundaries you define.",
  },
  {
    q: "Is there a free trial for Growth?",
    a: "Yes. Growth includes a 14-day free trial with full feature access. No credit card required to start.",
  },
];

export default function PricingPage() {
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
            <Link
              href="/capabilities"
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              Integrations
            </Link>
            <Link href="/pricing" className="text-foreground font-medium">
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
      <section className="py-20 border-b border-border text-center">
        <div className="max-w-3xl mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold text-primary uppercase tracking-widest">Pricing</p>
          <h1 className="text-5xl font-bold tracking-tight text-balance">
            Start with the tools you already use.
          </h1>
          <p className="text-xl text-muted-foreground text-balance">
            Connect your ecosystem. Organize your work. Assign the heavy lifting.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
            {PLANS.map((plan) => (
              <Card
                key={plan.name}
                className={`p-7 flex flex-col gap-6 border transition-colors ${
                  plan.highlight ? "border-primary shadow-md shadow-primary/10" : "border-border"
                }`}
              >
                {/* Header */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg font-semibold">{plan.name}</h2>
                    {plan.badge && (
                      <Badge className="text-xs bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                        {plan.badge}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold">{plan.price}</span>
                    {plan.period && (
                      <span className="text-sm text-muted-foreground">{plan.period}</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {plan.description}
                  </p>
                </div>

                {/* CTA */}
                <Button
                  className={`w-full font-semibold ${
                    plan.highlight ? "bg-primary hover:bg-primary/90 text-primary-foreground" : ""
                  }`}
                  variant={plan.highlight ? "default" : "outline"}
                  asChild
                >
                  <Link href={plan.ctaHref}>
                    {plan.cta}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>

                {/* Features */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Included
                  </p>
                  <ul className="space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-foreground">
                        <CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing */}
                {plan.missing.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Not included
                    </p>
                    <ul className="space-y-2">
                      {plan.missing.map((f) => (
                        <li
                          key={f}
                          className="flex items-start gap-2 text-sm text-muted-foreground/60"
                        >
                          <Minus className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust statement */}
      <section className="py-10 border-y border-border bg-muted/20 text-center">
        <div className="max-w-3xl mx-auto px-6 space-y-2">
          <p className="text-sm font-medium text-foreground">
            Your work. Your context. Your approval.
          </p>
          <p className="text-xs text-muted-foreground">
            The Twin cannot bypass workspace policy, governance, permission, or required approval on
            any plan.
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="max-w-3xl mx-auto px-6 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-primary uppercase tracking-widest">FAQ</p>
            <h2 className="text-2xl font-bold">Common questions</h2>
          </div>
          <div className="divide-y divide-border">
            {FAQ.map((item) => (
              <div key={item.q} className="py-5 space-y-2">
                <p className="font-medium text-foreground">{item.q}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-border bg-muted/20 text-center">
        <div className="max-w-2xl mx-auto px-6 space-y-6">
          <h2 className="text-3xl font-bold text-balance">
            Ready to see your work arrive organized?
          </h2>
          <p className="text-muted-foreground">
            Connect your ecosystem. Organize your work. Assign the heavy lifting.
          </p>
          <Button
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-10"
            asChild
          >
            <Link href="/sign-up">Activate Workspace</Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
