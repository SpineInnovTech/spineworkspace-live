import type { ProjectionManifest } from "../types";

export const people: ProjectionManifest = {
  id: "people",
  host: "people",
  name: "People",
  description: "People workspace — hiring, onboarding, performance, engagement",
  icon: "Users",
  color: "#06b6d4",
  views: [
    {
      id: "dashboard",
      label: "Dashboard",
      path: "dashboard",
      icon: "LayoutDashboard",
      kind: "dashboard",
      entity: "employee",
      description: "People overview and KPIs",
    },
    {
      id: "hiring",
      label: "Hiring",
      path: "hiring",
      icon: "UserPlus",
      kind: "table",
      entity: "candidate",
      description: "Recruitment pipeline",
    },
    {
      id: "onboarding",
      label: "Onboarding",
      path: "onboarding",
      icon: "UserCheck",
      kind: "table",
      entity: "onboarding",
      description: "New hire onboarding",
    },
    {
      id: "performance",
      label: "Performance",
      path: "performance",
      icon: "Star",
      kind: "table",
      entity: "performance_review",
      description: "Performance reviews and goals",
    },
    {
      id: "engagement",
      label: "Engagement",
      path: "engagement",
      icon: "Heart",
      kind: "dashboard",
      entity: "engagement",
      description: "Employee engagement metrics",
    },
  ],
  skills: [
    {
      id: "hiring-analysis",
      label: "Hiring Analysis",
      capabilityRef: "twin.hiring-analysis",
      description: "Analyze hiring pipeline and trends",
    },
  ],
  agents: [
    {
      id: "people-twin",
      label: "People Twin",
      capabilityRef: "twin.people",
      description: "People operations intelligence",
    },
  ],
  workflows: [
    {
      id: "onboarding-checklist",
      label: "Onboarding Checklist",
      trigger: "manual",
      description: "New hire onboarding workflow",
    },
  ],
  capabilityRefs: ["people.*", "hr.*", "hiring.*"],
  roleRules: ["hr", "people-ops", "recruiting"],
  industryRules: [],
  contextAssembly: [
    {
      id: "domain-context",
      label: "Domain Context",
      sources: ["spine", "connectors", "memory"],
      description: "Domain-specific context assembly",
    },
  ],
  aiModels: [
    {
      id: "domain-assistant",
      label: "Domain Assistant",
      model: "gpt-4o",
      purpose: "Domain-specific AI assistance",
      description: "AI model for domain-specific tasks",
    },
  ],
};
