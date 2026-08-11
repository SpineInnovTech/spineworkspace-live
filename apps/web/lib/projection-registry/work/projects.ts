import type { ProjectionManifest } from "../types";

export const projects: ProjectionManifest = {
  id: "projects",
  host: "projects",
  name: "Projects",
  description: "Projects workspace — tasks, timelines, resources, deliverables",
  icon: "FolderOpen",
  color: "#10b981",
  views: [
    {
      id: "dashboard",
      label: "Dashboard",
      path: "dashboard",
      icon: "LayoutDashboard",
      kind: "dashboard",
      entity: "project",
      description: "Project portfolio overview",
    },
    {
      id: "projects",
      label: "Projects",
      path: "projects",
      icon: "FolderOpen",
      kind: "table",
      entity: "project",
      description: "Project list and status",
    },
    {
      id: "tasks",
      label: "Tasks",
      path: "tasks",
      icon: "CheckSquare",
      kind: "table",
      entity: "task",
      description: "Task management",
    },
    {
      id: "timeline",
      label: "Timeline",
      path: "timeline",
      icon: "Calendar",
      kind: "calendar",
      entity: "milestone",
      description: "Project timeline and milestones",
    },
    {
      id: "resources",
      label: "Resources",
      path: "resources",
      icon: "Users",
      kind: "table",
      entity: "resource",
      description: "Resource allocation",
    },
  ],
  skills: [
    {
      id: "project-analysis",
      label: "Project Analysis",
      capabilityRef: "twin.project-analysis",
      description: "Analyze project health and delivery",
    },
  ],
  agents: [
    {
      id: "projects-twin",
      label: "Projects Twin",
      capabilityRef: "twin.projects",
      description: "Project management intelligence",
    },
  ],
  workflows: [
    {
      id: "project-status",
      label: "Project Status",
      trigger: "schedule",
      description: "Weekly project status update",
    },
  ],
  capabilityRefs: ["project.*", "task.*", "resource.*"],
  roleRules: ["project-manager", "delivery-manager"],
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
