"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { Code, GitBranch, Bug, Shield, BarChart3, Zap } from "lucide-react";

export default function EngineeringPage() {
  return (
    <SubdomainLanding
      subdomain="engineering"
      headline="Ship faster with full context."
      subheadline="See code, deployments, and incidents in one view."
      description="The Engineering Workbench gives you code intelligence, deployment visibility, and AI-powered development assistance."
      features={[
        {
          icon: <Code className="w-6 h-6" />,
          title: "Code Intelligence",
          description: "See code quality, reviews, and technical debt across repositories.",
        },
        {
          icon: <GitBranch className="w-6 h-6" />,
          title: "Deployment Tracking",
          description: "Track deployments, rollbacks, and release health in real-time.",
        },
        {
          icon: <Bug className="w-6 h-6" />,
          title: "Incident Management",
          description: "See incidents, outages, and post-mortems with root cause analysis.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Security Posture",
          description: "Track vulnerabilities, compliance, and security metrics across services.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Engineering Metrics",
          description: "Track velocity, DORA metrics, and team performance.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description:
            "Connect GitHub, CI/CD, and monitoring tools once. Everything discovers automatically.",
        },
      ]}
      color="#06b6d4"
    />
  );
}
