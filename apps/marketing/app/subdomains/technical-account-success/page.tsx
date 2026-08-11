"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Wrench, Users, Shield, TrendingUp, BarChart3, Zap } from "lucide-react";

export default function TechnicalAccountSuccessPage() {
  return (
    <SubdomainLanding
      subdomain="technical-account-success"
      headline="Technical excellence for every account."
      subheadline="See technical health, integrations, and adoption metrics."
      description="The Technical Account Success Workbench gives you technical visibility, integration health, and AI-powered recommendations."
      features={[
        {
          icon: <Wrench className="w-6 h-6" />,
          title: "Technical Health",
          description: "Monitor API usage, integration health, and technical debt across accounts.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Stakeholder Mapping",
          description: "Track technical contacts, decision makers, and influencers.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Security Posture",
          description: "Monitor security compliance and vulnerability status per account.",
        },
        {
          icon: <TrendingUp className="w-6 h-6" />,
          title: "Adoption Metrics",
          description: "Track feature adoption, API usage, and integration depth.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Performance Monitoring",
          description: "Real-time performance metrics and SLA compliance tracking.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect monitoring, CRM, and support tools once. Everything discovers automatically.",
        },
      ]}
      color="#84cc16"
    />
  );
}
