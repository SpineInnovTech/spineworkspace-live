"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { BarChart3, TrendingUp, Database, Users, Target, Zap } from "lucide-react";

export default function BusinessIntelligencePage() {
  return (
    <SubdomainLanding
      subdomain="business-intelligence"
      headline="Data-driven decisions, not gut feelings."
      subheadline="See metrics, trends, and insights across every department."
      description="The Business Intelligence Workbench gives you unified analytics, cross-department visibility, and AI-powered insights."
      features={[
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Unified Analytics",
          description: "See metrics from sales, marketing, finance, and operations in one view.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Trend Analysis",
          description: "Identify patterns, anomalies, and trends across your business data.",
        },
        {
          icon: <Database className="w-6 h-6" />,
          title: "Data Integration",
          description: "Connect and reconcile data from every source with canonical truth.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Department Views",
          description: "Role-specific dashboards for every department and function.",
        },
        {
          icon: <Target className="w-6 h-6" />,
          title: "KPI Tracking",
          description: "Track KPIs, targets, and performance across the organization.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect data sources once. Everything discovers and reconciles automatically.",
        },
      ]}
      color="#a855f7"
    />
  );
}
