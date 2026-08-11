"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Ticket, Users, HeartPulse, Shield, BarChart3, Zap } from "lucide-react";

export default function SupportPage() {
  return (
    <SubdomainLanding
      subdomain="support"
      headline="Resolve faster with full context."
      subheadline="See customer history, product usage, and issue patterns."
      description="The Support Workbench gives you ticket intelligence, customer context, and AI-powered resolution assistance."
      features={[
        {
          icon: <Ticket className="w-6 h-6" />,
          title: "Ticket Intelligence",
          description: "See ticket status, priority, and resolution patterns across channels.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Customer Context",
          description: "Full context on every customer — history, usage, and engagement.",
        },
        {
          icon: <HeartPulse className="w-6 h-6" />,
          title: "Satisfaction Tracking",
          description: "Track CSAT, NPS, and customer satisfaction trends.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "SLA Management",
          description: "Monitor SLA compliance and escalation patterns.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Support Metrics",
          description: "Track response times, resolution rates, and team performance.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description: "Connect helpdesk, CRM, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#f59e0b"
    />
  );
}
