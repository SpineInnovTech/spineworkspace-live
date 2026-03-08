/**
 * Pricing Page - Marketing landing page for pricing plans
 * 
 * Uses Anti-Gravity dark theme for brand consistency
 * Integrated with shared Navigation and Footer components
 */
import { Link } from "react-router";
import { Check, Zap, Users, Building2, Rocket, ArrowRight, Shield, Smartphone, MessageSquare, Headphones } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { APP_SIGNUP_URL } from "@/lib/app-urls";
import Navigation from "@/components/landing/sections/Navigation";
import Footer from "@/components/landing/sections/Footer";

const tiers = [
  {
    name: "Starter",
    icon: Zap,
    price: "Free",
    period: "forever",
    description: "For individual business owners exploring connected workspace.",
    features: [
      "2 tool connections (e.g., QuickBooks + Slack)",
      "Basic unified dashboard",
      "Daily auto-sync",
      "Morning Brief via email or Slack",
      "Community support",
      "Works on any phone (PWA)",
    ],
    cta: "Start Free",
    popular: false,
  },
  {
    name: "Growth",
    icon: Rocket,
    price: "$99",
    period: "/month",
    description: "For growing businesses that need intelligence and full automation.",
    features: [
      "Everything in Starter, plus:",
      "Unlimited tool connections",
      "AI-powered insights & recommendations",
      "Advanced analytics & reporting",
      "Team collaboration (5 seats)",
      "Priority support",
      "Custom workflows & automations",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Enterprise",
    icon: Building2,
    price: "Custom",
    period: "",
    description: "For organizations with advanced compliance, multi-location, and scale needs.",
    features: [
      "Dedicated infrastructure",
      "Custom data fields",
      "Single Sign-On authentication",
      "Data privacy compliance suite",
      "Sensitive data encrypted separately",
      "Dedicated success manager",
      "Custom connectors for any tool",
      "Data stays in your country — guaranteed",
      "99.9% uptime guarantee",
    ],
    cta: "Contact Sales",
    popular: false,
  },
];

const includedFeatures = [
  { icon: Smartphone, label: "Works on Any Device", desc: "PWA — phones, tablets, desktops" },
  { icon: MessageSquare, label: "Messaging Integration", desc: "Morning Brief & alerts via Slack, Teams, or SMS" },
  { icon: Shield, label: "Regional Data Residency", desc: "Your data stays in your region" },
  { icon: Headphones, label: "Support", desc: "Community or priority, your choice" },
];

const faqItems = [
  {
    q: "Does it work on any device?",
    a: "Yes! IntegrateWise is a Progressive Web App (PWA) that works on any phone, tablet, or desktop — even with slow networks. Offline mode lets you view cached data and sync when you're back online.",
  },
  {
    q: "Do I need to stop using my current tools?",
    a: "No. Your accounting stays. Your CRM stays. We plug into your existing tools — no migration, no 'switching systems.' Your team keeps using what they know.",
  },
  {
    q: "Is my data secure? Where is it stored?",
    a: "All data is encrypted at rest and in transit using AES-256. We offer regional data residency options (US, EU, APAC). We never train AI models on your data. Full audit trails on every action.",
  },
  {
    q: "How fast is the setup?",
    a: "30 minutes. Sign up, connect your tools via OAuth, and see your first insight — like 'You have 3 customers who chatted yesterday but have unpaid invoices.'",
  },
  {
    q: "Can the AI understand multiple languages?",
    a: "Yes! Ask 'Which customers delayed payment this month?' or 'Show me top 5 leads' in your preferred language — the system understands natural language queries.",
  },
  {
    q: "What if I want to leave IntegrateWise?",
    a: "No vendor lock-in. Daily automated exports of your data in CSV/JSON format to your own storage. If you ever leave, you keep everything.",
  },
];

export function PricingPage() {
  return (
    <div className="min-h-screen bg-iw-bg">
      <Navigation />

      {/* Hero */}
      <section className="pt-32 pb-20 px-6 lg:px-12">
        <div className="max-w-4xl mx-auto text-center">
          <span className="font-mono text-xs tracking-[0.2em] text-iw-accent uppercase">
            Pricing
          </span>
          <h1 className="mt-6 font-display font-bold text-4xl lg:text-6xl text-iw-text">
            Start Free. Scale When Ready.
          </h1>
          <p className="mt-6 text-lg text-iw-text-secondary max-w-2xl mx-auto">
            No credit card required. Cancel anytime. 40% lower total cost than legacy ERP integrations.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-iw-text-secondary">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Over 2,400 businesses connected this month
          </div>
        </div>
      </section>

      {/* Tiers */}
      <section className="py-16 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tiers.map((tier) => (
              <Card
                key={tier.name}
                className={`relative h-full rounded-2xl border transition-all duration-300 hover:-translate-y-1 ${
                  tier.popular 
                    ? "bg-iw-accent/10 border-iw-accent/30 shadow-lg shadow-iw-accent/10" 
                    : "bg-white/5 border-white/10 hover:bg-white/[0.07]"
                }`}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-iw-accent text-iw-bg rounded-full px-4">
                    Most Popular
                  </Badge>
                )}
                <CardContent className="p-7">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-iw-accent/20 flex items-center justify-center">
                      <tier.icon className="h-5 w-5 text-iw-accent" />
                    </div>
                    <h3 className="text-lg font-display font-medium text-iw-text">{tier.name}</h3>
                  </div>
                  <div className="mb-4">
                    <span className="text-4xl font-display font-bold text-iw-text">{tier.price}</span>
                    {tier.period && (
                      <span className="text-iw-text-secondary ml-1 text-sm">{tier.period}</span>
                    )}
                  </div>
                  <p className="text-sm text-iw-text-secondary mb-6">{tier.description}</p>

                  <Button
                    className={`w-full mb-6 rounded-full ${
                      tier.popular 
                        ? "bg-iw-accent text-iw-bg hover:bg-iw-accent/90" 
                        : "bg-white/10 text-iw-text hover:bg-white/20 border border-white/10"
                    }`}
                    asChild
                  >
                    <Link to={tier.cta === "Contact Sales" ? "/contact" : `${APP_SIGNUP_URL}?plan=${tier.name.toLowerCase()}`}>
                      {tier.cta}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>

                  <ul className="space-y-3">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-iw-text-secondary">
                        <Check className="h-4 w-4 shrink-0 mt-0.5 text-iw-accent" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Every Plan Includes */}
      <section className="py-16 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-iw-text text-center mb-12">
            Every Plan Includes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {includedFeatures.map((item) => (
              <div key={item.label} className="text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-iw-accent/20 flex items-center justify-center mb-3">
                  <item.icon className="h-5 w-5 text-iw-accent" />
                </div>
                <h4 className="text-sm font-medium text-iw-text mb-1">{item.label}</h4>
                <p className="text-xs text-iw-text-secondary">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-display font-bold text-iw-text text-center mb-12">
            Frequently Asked Questions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {faqItems.map((item) => (
              <div key={item.q}>
                <h4 className="text-sm font-medium text-iw-text mb-2">{item.q}</h4>
                <p className="text-sm text-iw-text-secondary leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-6 lg:px-12 border-t border-white/5">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="font-display font-bold text-3xl lg:text-4xl text-iw-text mb-6">
            Ready to get started?
          </h2>
          <p className="text-iw-text-secondary mb-8">
            Join thousands of businesses already using IntegrateWise to unify their workflow.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href={APP_SIGNUP_URL}>
              <Button 
                size="lg" 
                className="bg-iw-accent text-iw-bg font-semibold px-8 py-6 text-base btn-lift"
              >
                <Rocket className="mr-2 w-5 h-5" />
                Start Free Trial
              </Button>
            </a>
            <Link to="/contact">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-white/20 text-iw-text hover:bg-white/5 px-8 py-6 text-base"
              >
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default PricingPage;
