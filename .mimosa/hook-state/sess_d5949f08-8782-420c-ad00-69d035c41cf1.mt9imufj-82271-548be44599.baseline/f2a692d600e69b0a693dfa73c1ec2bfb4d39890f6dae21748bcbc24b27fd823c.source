import type * as React from "react";

export interface WorkspaceFieldConfig {
  id: string;
  label: string;
  fieldType: string;
  required?: boolean;
}

export interface WorkspaceStageConfig {
  id: string;
  label: string;
  color?: string;
}

export interface WorkspaceViewConfig {
  id?: string;
  label: string;
  mode: "kanban" | "table" | "grid";
  defaultSort?: any;
  columns?: Array<{
    id: string;
    label: string;
    sort?: (a: any, b: any) => number;
    render?: (val: any) => React.ReactNode;
  }>;
}

export interface WorkspaceConfig {
  department: string;
  label: string;
  description: string;
  objectType: string;
  fields: WorkspaceFieldConfig[];
  stages?: WorkspaceStageConfig[];
  views: WorkspaceViewConfig[];
}

export function getWorkspaceConfig(
  department: string,
  _industry: string = "general"
): WorkspaceConfig | null {
  return {
    department,
    label: `${department.charAt(0).toUpperCase() + department.slice(1)} Workspace`,
    description: `Operational workspace for ${department}`,
    objectType: department === "salesops" ? "deal" : "ticket",
    fields: [
      { id: "title", label: "Title", fieldType: "text" },
      { id: "stage", label: "Stage", fieldType: "select" },
      { id: "amount", label: "Amount", fieldType: "currency" },
    ],
    stages: [
      { id: "new", label: "New", color: "#3B82F6" },
      { id: "in_progress", label: "In Progress", color: "#F59E0B" },
      { id: "completed", label: "Completed", color: "#10B981" },
    ],
    views: [
      { id: "kanban", label: "Kanban", mode: "kanban" },
      { id: "table", label: "Table", mode: "table" },
    ],
  };
}
