"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { HeartPulse, AlertTriangle, Users, TrendingUp, Shield, Zap } from "lucide-react";

export default function CustomerSuccessPage() {
  return (
    <SubdomainLanding
      subdomain="cs"
      headline="Keep customers healthy and renewing."
      subheadline="See health scores, risks, and engagement across every account."
      description="The Customer Success Workbench gives you account health visibility, renewal intelligence, and proactive risk management."
      features={[
        {
          icon: <HeartPulse className="w-6 h-6" />,
          title: "Health Scoring",
          description:
            "Real-time health scores based on engagement, usage, support tickets, and sentiment.",
        },
        {
          icon: <AlertTriangle className="w-6 h-6" />,
          title: "Risk Detection",
          description:
            "AI identifies at-risk accounts before they churn, with recommended interventions.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Account 360",
          description:
            "Full context on every account — contacts, history, contracts, and engagement timeline.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Renewal Pipeline",
          description:
            "Track upcoming renewals, expansion opportunities, and churn risk in one view.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Proactive Outreach",
          description:
            "AI drafts personalized outreach based on account signals and engagement patterns.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect support, CRM, and product tools once. Everything discovers automatically.",
        },
      ]}
      color="#f59e0b"
    />
  );
}
