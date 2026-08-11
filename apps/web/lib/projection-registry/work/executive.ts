import type { ProjectionManifest } from "../types";

export const executive: ProjectionManifest = {
  id: "executive",
  host: "executive",
  name: "Executive",
  description: "Executive workspace — strategy, board, OKRs, company health",
  icon: "Crown",
  color: "#d946ef",
  views: [
    {
      id: "dashboard",
      label: "Dashboard",
      path: "dashboard",
      icon: "LayoutDashboard",
      kind: "dashboard",
      entity: "okr",
      description: "Company health overview",
    },
    {
      id: "okrs",
      label: "OKRs",
      path: "okrs",
      icon: "Target",
      kind: "table",
      entity: "okr",
      description: "OKR tracking",
    },
    {
      id: "board",
      label: "Board",
      path: "board",
      icon: "Users",
      kind: "table",
      entity: "board_package",
      description: "Board meeting preparation",
    },
    {
      id: "strategy",
      label: "Strategy",
      path: "strategy",
      icon: "Compass",
      kind: "canvas",
      entity: "strategy",
      description: "Strategic initiatives",
    },
    {
      id: "company-health",
      label: "Company Health",
      path: "company-health",
      icon: "Activity",
      kind: "dashboard",
      entity: "company_health",
      description: "Company-wide health metrics",
    },
  ],
  skills: [
    {
      id: "company-health-analysis",
      label: "Company Health Analysis",
      capabilityRef: "twin.company-health",
      description: "Analyze company-wide health metrics",
    },
  ],
  agents: [
    {
      id: "executive-twin",
      label: "Executive Twin",
      capabilityRef: "twin.executive",
      description: "Executive intelligence",
    },
  ],
  workflows: [
    {
      id: "board-prep",
      label: "Board Prep",
      trigger: "schedule",
      description: "Quarterly board preparation",
    },
  ],
  capabilityRefs: ["executive.*", "strategy.*", "okr.*"],
  roleRules: ["ceo", "cfo", "coo", "executive"],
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
