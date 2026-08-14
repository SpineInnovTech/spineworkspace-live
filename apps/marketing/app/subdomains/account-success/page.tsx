"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Users, HeartPulse, AlertTriangle, TrendingUp, Shield, Zap } from "lucide-react";

export default function AccountSuccessPage() {
  return (
    <SubdomainLanding
      subdomain="account-success"
      headline="Drive adoption and expansion."
      subheadline="See account health, usage, and growth opportunities."
      description="The Account Success Workbench gives you adoption visibility, expansion intelligence, and proactive account management."
      features={[
        {
          icon: <HeartPulse className="w-6 h-6" />,
          title: "Adoption Tracking",
          description: "See feature adoption, usage patterns, and engagement scores.",
        },
        {
          icon: <AlertTriangle className="w-6 h-6" />,
          title: "Risk Detection",
          description: "AI identifies churn risks and suggests proactive interventions.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Account 360",
          description: "Full context on every account — contacts, history, contracts, and health.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Expansion Pipeline",
          description: "Track upsell and cross-sell opportunities with AI recommendations.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Success Planning",
          description: "Create and track success plans with milestones and outcomes.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect CRM, product analytics, and support tools once. Everything discovers automatically.",
        },
      ]}
      color="#f97316"
    />
  );
}
