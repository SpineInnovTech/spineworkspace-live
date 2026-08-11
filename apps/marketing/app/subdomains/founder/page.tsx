"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Users, BarChart3, TrendingUp, Target, Shield, Zap } from "lucide-react";

export default function FounderPage() {
  return (
    <SubdomainLanding
      subdomain="founder"
      headline="Command your entire organization from one surface."
      subheadline="See everything. Approve what matters. Let AI handle the rest."
      description="The Founder Workbench gives you a single view across sales, finance, operations, and strategy — with AI Twin surfacing the decisions that need your attention."
      features={[
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Unified Dashboard",
          description:
            "See revenue, pipeline, burn rate, and key metrics across every department in one view.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "Strategic Priorities",
          description:
            "Track OKRs, initiatives, and strategic objectives with real-time progress updates.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Governance Gate",
          description:
            "Every AI action requires your approval. Review proposals, approve execution, audit outcomes.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Team Intelligence",
          description:
            "See team health, workload distribution, and performance signals across departments.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Twin Insights",
          description:
            "Your AI Twin surfaces risks, opportunities, and decisions that need your attention.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect once to your entire ecosystem. No N×M reconnections. Every tool discovers automatically.",
        },
      ]}
      color="#6366f1"
    />
  );
}
