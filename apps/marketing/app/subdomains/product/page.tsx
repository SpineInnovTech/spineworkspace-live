"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Rocket, Bug, GitBranch, Users, BarChart3, Zap } from "lucide-react";

export default function ProductPage() {
  return (
    <SubdomainLanding
      subdomain="product"
      headline="Build what matters, faster."
      subheadline="See features, bugs, and user feedback in one view."
      description="The Product Workbench gives you feature tracking, user intelligence, and AI-powered prioritization."
      features={[
        {
          icon: <Rocket className="w-6 h-6" />,
          title: "Feature Tracking",
          description: "Track features from ideation to launch with full context and dependencies.",
        },
        {
          icon: <Bug className="w-6 h-6" />,
          title: "Issue Management",
          description:
            "See bugs, issues, and feedback with prioritization and resolution tracking.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "User Intelligence",
          description: "Understand user behavior, feedback, and adoption patterns.",
        },
        {
          icon: <GitBranch className="w-6 h-6" />,
          title: "Roadmap Visibility",
          description: "See the roadmap, dependencies, and progress across teams.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Product Metrics",
          description: "Track adoption, engagement, and product-market fit signals.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect Jira, GitHub, analytics, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#3b82f6"
    />
  );
}
