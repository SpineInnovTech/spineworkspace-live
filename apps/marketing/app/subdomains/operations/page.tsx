"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Settings, Users, BarChart3, Shield, Workflow, Zap } from "lucide-react";

export default function OperationsPage() {
  return (
    <SubdomainLanding
      subdomain="operations"
      headline="Operational excellence, automated."
      subheadline="See processes, workflows, and team performance in one view."
      description="The Operations Workbench gives you process visibility, workflow automation, and AI-powered optimization."
      features={[
        {
          icon: <Settings className="w-6 h-6" />,
          title: "Process Visibility",
          description: "See every process, workflow, and operational metric in real-time.",
        },
        {
          icon: <Workflow className="w-6 h-6" />,
          title: "Workflow Automation",
          description: "Automate repetitive tasks and handoffs with AI-powered workflows.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Team Performance",
          description: "Track team workload, capacity, and performance across departments.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Operational Metrics",
          description: "Real-time dashboards for SLAs, throughput, and operational health.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Governance",
          description:
            "Policy enforcement, approval workflows, and audit trails for every operation.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect project management, HR, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#14b8a6"
    />
  );
}
