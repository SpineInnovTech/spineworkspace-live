"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { BookOpen, Search, Users, Shield, BarChart3, Zap } from "lucide-react";

export default function KnowledgeManagementPage() {
  return (
    <SubdomainLanding
      subdomain="knowledge-management"
      headline="Institutional memory, preserved."
      subheadline="See decisions, learnings, and context across every project."
      description="The Knowledge Management Workbench gives you decision tracking, learning capture, and AI-powered knowledge discovery."
      features={[
        {
          icon: <BookOpen className="w-6 h-6" />,
          title: "Decision Tracking",
          description: "Capture and track every decision with context, rationale, and outcomes.",
        },
        {
          icon: <Search className="w-6 h-6" />,
          title: "Knowledge Discovery",
          description:
            "AI-powered search across documents, conversations, and institutional memory.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Learning Capture",
          description: "Capture learnings, best practices, and insights from every project.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Governance",
          description: "Control who can access, edit, and publish knowledge artifacts.",
        },
        {
          icon: <BarChart3 className="w-6 h-6" />,
          title: "Knowledge Metrics",
          description: "Track knowledge usage, gaps, and quality across the organization.",
        },
        {
          icon: <Zap className="w-6 h-6" />,
          title: "One Auth",
          description: "Connect docs, wikis, and tools once. Everything discovers automatically.",
        },
      ]}
      color="#0ea5e9"
    />
  );
}
