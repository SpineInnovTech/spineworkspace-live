"use client";

import { SubdomainLanding } from "@/components/subdomain-landing";
import { BookOpen, Search, Users, Shield, BarChart3, Zap } from "lucide-react";

export default function BookOfRecordsPage() {
  return (
    <SubdomainLanding
      subdomain="book-of-records"
      headline="Every organizational memory in one governed system."
      subheadline="See decisions, learnings, and context across every project."
      description="The Book of Records Workbench gives you institutional memory, decision tracking, and AI-powered knowledge discovery."
      features={[
        {
          icon: <BookOpen className="w-6 h-6" />,
          title: "Institutional Memory",
          description: "Capture and preserve every decision, learning, and commitment.",
        },
        {
          icon: <Search className="w-6 h-6" />,
          title: "Knowledge Discovery",
          description: "AI-powered search across organizational memory and context.",
        },
        {
          icon: <Users className="w-6 h-6" />,
          title: "Collaborative Knowledge",
          description: "Teams contribute and access shared knowledge and context.",
        },
        {
          icon: <Shield className="w-6 h-6" />,
          title: "Governance",
          description: "Control access, approvals, and publication of organizational knowledge.",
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
