import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL, APP_SIGNUP_URL } from "@/lib/app-urls";
import { Check, Sparkles } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: "Free forever",
    priceSub: null,
    target: "Individual business owners",
    users: "1",
    tools: "2",
    dashboard: "Basic unified dashboard",
    automation:
      "Daily auto-sync, Morning Brief",
    support: "Community",
    devices: "PWA (all devices)",
    security: "Standard AES-256",
    cta: "Start Free",
    ctaHref: "/app",
    ctaExternal: false,
    popular: false,
  },
  {
    id: "growth",
    name: "Growth",
    price: "$99",
    priceSub: "/ month",
    target: "Growing businesses",
    users: "Up to 5",
    tools: "10",
    dashboard: "Full unified dashboard",
    automation:
      "Smart automation, predictive alerts, tax compliance, anomaly detection",
    support: "Priority",
    devices: "PWA (all devices)",
    security: "AES-256 + regional residency",
    cta: "Start Free Trial",
    ctaHref: APP_SIGNUP_URL,
    ctaExternal: false,
    popular: true,
  },
  {
    id: "business",
    name: "Business",
    price: "$35",
    priceSub: "/ user / month",
    target: "Teams needing role-based workflows",
    users: "Unlimited",
    tools: "Unlimited",
    dashboard: "Role-based views (CEO, Sales, Accounts)",
    automation:
      "Team approval workflows, messaging bot, MS Teams & Slack integration, advanced analytics",
    support: "Priority with SLA",
    devices: "PWA (all devices)",
    security: "AES-256 + audit trails",
    cta: "Start Free Trial",
    ctaHref: APP_SIGNUP_URL,
    ctaExternal: false,
    popular: false,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    priceSub: null,
    target: "Advanced compliance & multi-location organizations",
    users: "Custom",
    tools: "Custom",
    dashboard: "Custom dashboards",
    automation:
      "Full automation, custom workflows, predictive insights",
    support: "Dedicated success manager",
    devices: "PWA (all devices)",
    security: "Enterprise-grade compliance, SSO, dedicated infrastructure",
    cta: "Contact Sales",
    ctaHref: DEMO_CALENDLY_URL,
    ctaExternal: true,
    popular: false,
  },
];

const ROW_KEYS = [
  "price",
  "target",
  "users",
  "tools",
  "dashboard",
  "automation",
  "support",
  "devices",
  "security",
] as const;

const ROW_LABELS: Record<(typeof ROW_KEYS)[number], string> = {
  price: "Price",
  target: "Target",
  users: "Users Included",
  tools: "Tool Connections",
  dashboard: "Dashboard",
  automation: "Automation / AI",
  support: "Support",
  devices: "Device Support",
  security: "Security / Compliance",
};

const INCLUDED = [
  "Works on any device (phone, tablet, desktop)",
  "Morning Brief & alerts via Slack, Teams, or SMS",
  "Regional data residency options",
  "Security & audit built in from day one",
];

const FAQS = [
  {
    q: "Does it work on any device?",
    a: "Yes, IntegrateWise is a PWA that works offline and online across phones, tablets, and desktops.",
  },
  {
    q: "Do I need to stop using my current tools?",
    a: "No migration needed. Keep your CRM, accounting, and project tools as-is.",
  },
  {
    q: "Is my data secure?",
    a: "All data is encrypted at rest and in transit (AES-256). Regional data residency options included. Full audit trails for every action.",
  },
  {
    q: "How fast is setup?",
    a: "30 minutes via OAuth. See your first insights immediately.",
  },
  {
    q: "Can AI understand multiple languages?",
    a: "Yes, ask natural language questions like “Which customers delayed payment this month?” or “Show top 5 leads.”",
  },
  {
    q: "Can I leave IntegrateWise?",
    a: "Absolutely. Daily exports of your data in CSV/JSON format — you retain full ownership.",
  },
];

const SETUP_STEPS = [
  "Connect your tools",
  "Workspace fills with insights",
  "Start making better decisions",
];

function PlanCTA({ plan }: { plan: (typeof PLANS)[number] }) {
  if (plan.ctaExternal) {
    return (
      <Button variant={plan.popular ? "default" : "outline"} className="w-full" asChild>
        <a href={plan.ctaHref} target="_blank" rel="noopener noreferrer">
          {plan.cta}
        </a>
      </Button>
    );
  }
  return (
    <Button variant={plan.popular ? "default" : "outline"} className="w-full" asChild>
      <Link to={plan.ctaHref}>{plan.cta}</Link>
    </Button>
  );
}

export function PricingPage() {
  return (
    <div className="py-16 md:py-24">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Hero */}
        <section className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
            Simple Pricing — Start Free. Scale When Ready
          </h1>
          <p className="text-muted-foreground mb-2">No credit card required</p>
          <p className="text-muted-foreground mb-6">Cancel anytime</p>
          <p className="text-foreground font-medium mb-1">
            40% lower total cost than legacy ERP integrations
          </p>
          <p className="text-sm text-muted-foreground mb-8">
            Over 2,400 businesses connected this month
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link to="/app">Start Free (Starter)</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to={APP_SIGNUP_URL}>Start Free Trial (Growth & Business)</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                Contact Sales (Enterprise)
              </a>
            </Button>
          </div>
        </section>

        {/* Side-by-side table */}
        <section className="mb-16 overflow-x-auto">
          <div className="min-w-[800px] rounded-xl border border-border overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-muted/50 border-b border-border">
                  <th className="p-4 font-semibold text-foreground w-[140px]">Plan</th>
                  {PLANS.map((plan) => (
                    <th
                      key={plan.id}
                      className={`p-4 font-semibold text-foreground min-w-[160px] ${
                        plan.popular ? "bg-primary/10 border-x border-primary/20" : ""
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {plan.popular && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-primary text-primary-foreground text-xs font-medium">
                            <Sparkles className="h-3 w-3" /> Most Popular
                          </span>
                        )}
                        {!plan.popular && plan.name}
                      </div>
                      {plan.popular && <span className="block mt-1">{plan.name}</span>}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROW_KEYS.map((key, i) => (
                  <tr
                    key={key}
                    className={`border-b border-border ${i % 2 === 0 ? "bg-muted/20" : "bg-background"}`}
                  >
                    <td className="p-4 font-medium text-foreground text-sm">
                      {ROW_LABELS[key]}
                    </td>
                    {PLANS.map((plan) => (
                      <td
                        key={plan.id}
                        className={`p-4 text-sm text-muted-foreground min-w-[160px] ${
                          plan.popular ? "bg-primary/5" : ""
                        }`}
                      >
                        {key === "price" ? (
                          <span className="text-foreground font-semibold">
                            {plan.price}
                            {plan.priceSub && (
                              <span className="font-normal text-muted-foreground">
                                {plan.priceSub}
                              </span>
                            )}
                          </span>
                        ) : (
                          (plan as Record<string, string>)[key]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-b border-border bg-muted/30">
                  <td className="p-4 font-medium text-foreground text-sm">CTA</td>
                  {PLANS.map((plan) => (
                    <td key={plan.id} className="p-4 min-w-[160px]">
                      <PlanCTA plan={plan} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* What's included */}
        <section className="mb-16">
          <h2 className="text-xl font-bold text-foreground mb-4 text-center">
            What&apos;s Included in Every Plan
          </h2>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-muted-foreground max-w-2xl mx-auto">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-primary shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* FAQ */}
        <section className="mb-16 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-foreground mb-6 text-center">
            FAQ
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {FAQS.map(({ q, a }) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="text-left">{q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* Conversion CTA */}
        <section className="text-center py-12 rounded-2xl border border-border bg-muted/30 px-4">
          <h2 className="text-2xl font-bold text-foreground mb-2">
            60-Second Setup — Start Seeing Value Immediately
          </h2>
          <ol className="list-decimal list-inside text-muted-foreground mb-8 max-w-sm mx-auto space-y-1">
            {SETUP_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link to="/app">Start Free (Starter)</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link to={APP_SIGNUP_URL}>Start Free Trial (Growth & Business)</Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                Contact Sales (Enterprise)
              </a>
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
}
