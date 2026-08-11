"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Megaphone, BarChart3, Users, Target, TrendingUp, Zap } from "lucide-react";

export default function MarketingPage() {
  return (
    <SubdomainLanding
      subdomain="marketing"
      headline="Campaign performance across every channel."
      subheadline="See what's working, what's wasted, and what to do next."
      description="The Marketing Workbench gives you campaign intelligence, attribution visibility, and AI-powered optimization recommendations."
      features={[
        {
          icon: <Megaphone className="w-6 h-6" />,
          title: "Campaign Intelligence",
          description:
            "Track campaign status, budgets, leads, conversion, and goal progress in one view.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Attribution Visibility",
          description: "See which channels and campaigns drive pipeline and revenue.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Lead Management",
          description:
            "Track leads from capture to conversion with full attribution and engagement history.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "Content Performance",
          description: "See which content drives engagement, traffic, and conversions.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "ROI Optimization",
          description:
            "AI identifies underperforming campaigns and suggests reallocation opportunities.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect ad platforms, analytics, and CRM once. Everything discovers automatically.",
        },
      ]}
      color="#ec4899"
    />
  );
}
