"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { TrendingUp, DollarSign, Users, Target, BarChart3, Zap } from "lucide-react";

export default function RevOpsPage() {
  return (
    <SubdomainLanding
      subdomain="revops"
      headline="Revenue operations, unified."
      subheadline="See pipeline, forecasting, and team performance in one view."
      description="The RevOps Workbench gives you revenue intelligence, forecasting visibility, and AI-powered optimization."
      features={[
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Revenue Intelligence",
          description: "Track revenue streams, trends, and growth opportunities.",
        },
        {
          icon: <DollarSign className="w-6 h-6" />,
          title: "Forecasting",
          description: "AI-powered revenue forecasting based on pipeline and historical patterns.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Team Performance",
          description: "Track quota attainment, win rates, and sales velocity.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "Pipeline Management",
          description: "See every deal stage, probability, and next action.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Commission Tracking",
          description: "Automated commission calculations and payout tracking.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description: "Connect CRM, billing, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#14b8a6"
    />
  );
}
