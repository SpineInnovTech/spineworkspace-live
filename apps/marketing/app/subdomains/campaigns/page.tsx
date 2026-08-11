"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Megaphone, BarChart3, Users, Target, TrendingUp, Zap } from "lucide-react";

export default function CampaignsPage() {
  return (
    <SubdomainLanding
      subdomain="campaigns"
      headline="Campaign performance, unified."
      subheadline="See every campaign across every channel in one view."
      description="The Campaigns Workbench gives you cross-channel visibility, attribution intelligence, and AI-powered optimization."
      features={[
        {
          icon: <Megaphone className="w-6 h-6" />,
          title: "Cross-Channel Visibility",
          description: "See campaigns across email, social, ads, and content in one view.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Attribution Intelligence",
          description: "Track which campaigns drive pipeline and revenue.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Audience Management",
          description: "Manage segments, personalization, and targeting across campaigns.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "Goal Tracking",
          description: "Track campaign goals, budgets, and ROI in real-time.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Optimization",
          description: "AI identifies underperforming campaigns and suggests improvements.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect ad platforms, email, and analytics once. Everything discovers automatically.",
        },
      ]}
      color="#e11d48"
    />
  );
}
