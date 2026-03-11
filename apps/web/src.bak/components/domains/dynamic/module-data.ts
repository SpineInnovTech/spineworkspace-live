import type { WorkspaceModule, ModulePack, UserWorkspaceLayout } from "../domain-types";

export const MODULE_REGISTRY: WorkspaceModule[] = [
  { id: "task-tracker", label: "Task Tracker", icon: "CheckSquare", sizeHint: "card", dataKey: "tasks", domainTags: ["personal", "ops"] },
  { id: "activity-feed", label: "Activity Feed", icon: "Activity", sizeHint: "panel", dataKey: "activity", domainTags: ["ops"] },
  { id: "revenue-chart", label: "Revenue Overview", icon: "TrendingUp", sizeHint: "full-width", dataKey: "revenue", domainTags: ["revops"] },
  { id: "integration-status", label: "Integration Status", icon: "Plug", sizeHint: "card", dataKey: "integrations", domainTags: ["ops"] },
];

export const MODULE_PACKS: Record<string, ModulePack> = {
  founderPack: { id: "founderPack", label: "Founder / Executive", modules: ["revenue-chart", "activity-feed", "integration-status"] },
  personalPack: { id: "personalPack", label: "Personal Productivity", modules: ["task-tracker", "activity-feed"] },
};

export const ROLE_TO_PACK: Record<string, string> = {
  admin: "founderPack",
  "business-ops": "founderPack",
  developer: "personalPack",
};

export function getDefaultPackForRole(role: string): ModulePack {
  return MODULE_PACKS[ROLE_TO_PACK[role] || "personalPack"];
}

export function getDefaultLayoutForRole(role: string): UserWorkspaceLayout {
  const pack = getDefaultPackForRole(role);
  return { baseSections: ["header", "summary"], attachedModules: [...pack.modules] };
}

export function getModuleData(dataKey: string): any {
  const DATA_MAP: Record<string, any> = {
    tasks: [
      { id: "t1", title: "Prepare QBR deck", status: "in-progress", priority: "high", dueDate: "2026-03-10" },
      { id: "t2", title: "Review renewal proposal", status: "todo", priority: "high", dueDate: "2026-03-11" },
    ],
    activity: [
      { id: "a1", type: "deal", title: "Deal moved to Closed Won", timestamp: "2 min ago", actor: "Priya S.", source: "Salesforce" },
      { id: "a2", type: "system", title: "Schema drift auto-corrected", timestamp: "8 min ago", actor: "Spine", source: "Data Spine" },
    ],
    revenue: [
      { month: "Jan", arr: 1508000 },
      { month: "Feb", arr: 1603000 },
      { month: "Mar", arr: 1781000 },
    ],
    integrations: [
      { id: "i1", name: "Salesforce", status: "healthy", lastSync: "2 min ago" },
      { id: "i2", name: "Stripe", status: "error", lastSync: "1h ago" },
    ],
  };
  return DATA_MAP[dataKey] ?? null;
}
