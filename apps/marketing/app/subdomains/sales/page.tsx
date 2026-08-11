"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { DollarSign, TrendingUp, Users, Target, BarChart3, Zap } from "lucide-react";

export default function SalesPage() {
  return (
    <SubdomainLanding
      subdomain="sales"
      headline="Close faster with full context."
      subheadline="See every deal, every contact, every signal — without switching tabs."
      description="The Sales Workbench gives you pipeline visibility, deal intelligence, and AI-powered recommendations to close faster and smarter."
      features={[
        {
          icon: <DollarSign className="w-6 h-6" />,
          title: "Pipeline Intelligence",
          description:
            "See every deal stage, probability, and next action across your entire pipeline.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Contact 360",
          description:
            "Full context on every contact — history, interactions, relationships, and engagement signals.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "Deal Acceleration",
          description:
            "AI identifies stalled deals, suggests next actions, and drafts follow-up emails.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Forecast Accuracy",
          description:
            "Real-time forecasting based on pipeline health, historical patterns, and engagement signals.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Performance Tracking",
          description: "Track quota attainment, win rates, and sales velocity across the team.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect CRM, email, calendar, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#10b981"
    />
  );
}
