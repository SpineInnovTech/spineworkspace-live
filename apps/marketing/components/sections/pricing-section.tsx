"use client";

import Link from "next/link";
import { ArrowRight, Check, Star } from "lucide-react";

export function PricingSection() {
  const plans = [
    {
      id: "starter",
      name: "Starter",
      tagline: "For small teams getting started",
      price: "Free",
      description: "Connect your core tools and experience the difference",
      features: [
        "Up to 5 team members",
        "3 core connectors (CRM, Email, Support)",
        "Basic workbench access",
        "Community support",
      ],
      cta: "Start Free",
      popular: false,
      color: "#a89f91",
    },
    {
      id: "growth",
      name: "Growth",
      tagline: "For growing teams",
      price: "$29",
      period: "/user/month",
      description: "Unify your operations across all domains",
      features: [
        "Up to 50 team members",
        "Unlimited connectors",
        "All domain workbenches",
        "Priority support",
        "Advanced AI capabilities",
        "Reconciliation audit logs",
      ],
      cta: "Start Growth Plan",
      popular: true,
      color: "#d4a574",
    },
    {
      id: "enterprise",
      name: "Enterprise",
      tagline: "For large organizations",
      price: "Custom",
      description: "Dedicated infrastructure and support for scale",
      features: [
        "Unlimited seats & tenants",
        "Custom integrations",
        "Dedicated support & TAM",
        "Self-hosted options",
        "Custom SLA guarantees",
        "Advanced security controls",
      ],
      cta: "Contact Sales",
      popular: false,
      color: "#8ec7e8",
    },
  ];

  return (
    <section className="py-20 sm:py-32">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Label */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#d4a574] px-4 py-1 rounded-full bg-[#d4a574]/10 border border-[#d4a574]/20">
            PRICING
          </div>
        </div>

        {/* Headline */}
        <div className="text-center mb-16">
          <h2 className="text-4xl sm:text-5xl font-bold text-[#f5efe6] leading-tight tracking-tight">
            Start small. Scale with you.
          </h2>
          <p className="mt-4 text-lg text-[#a89f91] max-w-2xl mx-auto">
            One workbench. All your tools. Pricing that grows with your needs.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan, index) => (
            <div
              key={plan.id}
              className={`relative p-8 rounded-2xl bg-[rgba(255,248,235,0.02)] border border-[rgba(255,248,235,0.06)] hover:bg-[rgba(255,248,235,0.04)] transition-colors ${
                plan.popular
                  ? "border-[#d4a574] shadow-[0_0_40px_rgba(212,165,116,0.15)]"
                  : ""
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#d4a574] text-black text-xs font-bold px-4 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}

              {/* Plan Header */}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-[#f5efe6] mb-1">{plan.name}</h3>
                <p className="text-[#a89f91] text-sm">{plan.tagline}</p>
              </div>

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-[#f5efe6]">{plan.price}</span>
                  {plan.period && (
                    <span className="text-[#a89f91] text-sm">{plan.period}</span>
                  )}
                </div>
                <p className="text-[#a89f91] text-sm mt-2">{plan.description}</p>
              </div>

              {/* Features */}
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center gap-3">
                    <Check
                      className="w-5 h-5 text-[#7a9e8b] flex-shrink-0"
                      style={{ color: plan.color }}
                    />
                    <span className="text-[#a89f91] text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              {/* CTA */}
              <Link
                href={plan.id === "enterprise" ? "/contact" : "https://activation.spineworkspace.com"}
                className={`w-full inline-flex items-center justify-center py-3 px-6 rounded-lg text-sm font-bold transition-colors ${
                  plan.popular
                    ? "bg-[#d4a574] text-black hover:bg-[#d4a574]/90 shadow-[0_4px_24px_rgba(212,165,116,0.3)]"
                    : "bg-[rgba(255,248,235,0.04)] text-[#f5efe6] border border-[#d4a574]/20 hover:bg-[#d4a574]/10"
                }`}
              >
                {plan.cta}
                {plan.id !== "enterprise" && <ArrowRight className="ml-2 w-4 h-4" />}
              </Link>
            </div>
          ))}
        </div>

        {/* Money Back Guarantee */}
        <div className="mt-12 text-center">
          <div className="inline-flex items-center gap-2 text-sm text-[#6b6358]">
            <ShieldCheck className="w-4 h-4 text-[#7a9e8b]" />
            <span>30-day money back guarantee on all paid plans</span>
          </div>
        </div>
      </div>
    </section>
  );
}

// Import ShieldCheck for the money back guarantee
import { ShieldCheck } from "lucide-react";
