import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { DEMO_CALENDLY_URL } from "@/lib/app-urls";
import { Check } from "lucide-react";

const PLANS = [
  {
    name: "Single User",
    price: 39,
    period: "month",
    description: "One seat. Full workspace. Connect your tools and get one source of truth.",
    features: [
      "Unified workspace",
      "Connect up to 5 tools",
      "Morning brief & signals",
      "Human-in-the-loop actions",
      "Email support",
    ],
    cta: "Get started",
    highlighted: true,
  },
  {
    name: "Team",
    price: null,
    period: "month",
    description: "For growing teams. More seats, more integrations, priority support.",
    features: [
      "Everything in Single User",
      "Unlimited integrations",
      "RBAC & audit trails",
      "Priority support",
      "Dedicated success check-in",
    ],
    cta: "Book a demo",
    highlighted: false,
  },
  {
    name: "Enterprise",
    price: null,
    period: "month",
    description: "Custom deployment, SLAs, and dedicated support for large organizations.",
    features: [
      "Everything in Team",
      "SSO / SAML",
      "Custom contracts & SLA",
      "Dedicated CSM",
      "On-prem or VPC options",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function PricingPage() {
  return (
    <div className="py-20">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="text-center mb-14">
          <h1 className="text-4xl font-bold text-foreground mb-4">Pricing</h1>
          <p className="text-muted-foreground text-lg">
            Flexible plans for teams of all sizes. Start with Single User or book a demo for Team and Enterprise.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-xl border p-6 flex flex-col ${
                plan.highlighted
                  ? "border-primary bg-primary/5 shadow-lg"
                  : "border-border bg-background"
              }`}
            >
              <h2 className="text-lg font-semibold text-foreground mb-1">{plan.name}</h2>
              <div className="mb-4">
                {plan.price !== null ? (
                  <>
                    <span className="text-3xl font-bold text-foreground">${plan.price}</span>
                    <span className="text-muted-foreground">/{plan.period}</span>
                  </>
                ) : (
                  <span className="text-2xl font-bold text-foreground">Custom</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground mb-6">{plan.description}</p>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="h-4 w-4 text-primary shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.highlighted ? "default" : "outline"}
                className="w-full"
                asChild
              >
                {plan.cta === "Book a demo" || plan.cta === "Contact sales" ? (
                  <a href={DEMO_CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                    {plan.cta}
                  </a>
                ) : (
                  <Link to="/app">{plan.cta}</Link>
                )}
              </Button>
            </div>
          ))}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-10">
          All plans include a 14-day free trial. No credit card required for Single User.
        </p>
      </div>
    </div>
  );
}
