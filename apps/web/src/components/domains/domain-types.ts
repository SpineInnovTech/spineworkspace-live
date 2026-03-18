/**
 * Domain Types — Each domain is a completely independent workspace.
 *
 * Domains are projections of the same Spine SSOT, but with
 * different sidebar nav, dashboards, and views per team context.
 */

export type DomainId =
  | "integratewise-apac"
  | "personal"
  | "account-success"
  | "revops"
  | "salesops"
  | "marketing"
  | "support"
  | "finance"
  | "legal"
  | "hr"
  | "tech"
  | "custom-dynamic";

export type DomainMode = "legacyShell" | "dynamicWorkspace";

export interface WorkspaceModule {
  id: string;
  label: string;
  icon: string;
  description?: string;
  sizeHint: "card" | "panel" | "full-width";
  dataKey: string;
  roleConstraints?: string[];
  domainTags?: string[];
}

export interface ModulePack {
  id: string;
  label: string;
  description?: string;
  modules: string[];
}

export interface UserWorkspaceLayout {
  baseSections: string[];
  attachedModules: string[];
  layoutPositions?: Record<string, { row: number; col: number; span: number }>;
}

export interface DomainConfig {
  id: DomainId;
  label: string;
  shortLabel: string;
  description: string;
  icon: string;
  gradient: string;
  accentColor: string;
  spineProjection: string; // which Spine projection to use
  suggestedConnectors: string[];
  defaultRole: string;
  mode?: DomainMode;
}

export const domainConfigs: Record<DomainId, DomainConfig> = {
  "integratewise-apac": {
    id: "integratewise-apac",
    label: "IntegrateWise APAC",
    shortLabel: "IW Console",
    description:
      "Full platform console — manage integrations, workflows, users, and all modules across your organization",
    icon: "🌏",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "bizops",
    suggestedConnectors: ["salesforce", "slack", "jira", "stripe", "google-workspace"],
    defaultRole: "admin",
    mode: "dynamicWorkspace",
  },
  personal: {
    id: "personal",
    label: "Personal Workspace",
    shortLabel: "Personal",
    description:
      "Your individual productivity hub — tasks, calendar, notes, goals, and personal knowledge base",
    icon: "👤",
    gradient: "from-[#F54476] to-[#D93060]",
    accentColor: "var(--iw-pink)",
    spineProjection: "bizops",
    suggestedConnectors: ["google-workspace", "slack", "calendly", "github"],
    defaultRole: "developer",
  },
  "account-success": {
    id: "account-success",
    label: "Account Success",
    shortLabel: "CS",
    description:
      "Customer health monitoring — account health scores, renewals, ticket tracking, and risk management",
    icon: "💚",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "bizops",
    suggestedConnectors: ["salesforce", "zendesk", "intercom", "slack", "hubspot"],
    defaultRole: "business-ops",
  },
  revops: {
    id: "revops",
    label: "Revenue Operations",
    shortLabel: "RevOps",
    description:
      "Revenue intelligence — pipeline visibility, forecasting, quota tracking, and revenue analytics across the org",
    icon: "📈",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "sales",
    suggestedConnectors: ["salesforce", "hubspot", "stripe", "quickbooks", "linkedin"],
    defaultRole: "business-ops",
  },
  salesops: {
    id: "salesops",
    label: "Sales Operations",
    shortLabel: "SalesOps",
    description:
      "Sales execution hub — pipeline management, deal rooms, activity tracking, lead management, and rep performance",
    icon: "🎯",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "sales",
    suggestedConnectors: ["salesforce", "linkedin", "calendly", "slack", "hubspot"],
    defaultRole: "sales",
    mode: "legacyShell",
  },
  marketing: {
    id: "marketing",
    label: "Marketing",
    shortLabel: "Marketing",
    description: "Campaigns, attribution, email studio, social, and marketing analytics",
    icon: "📣",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "marketing",
    suggestedConnectors: ["hubspot", "mailchimp", "linkedin", "google-analytics"],
    defaultRole: "marketing",
    mode: "dynamicWorkspace",
  },
  support: {
    id: "support",
    label: "Customer Support",
    shortLabel: "Support",
    description: "Ticket management, knowledge base, and support analytics",
    icon: "🎧",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "support",
    suggestedConnectors: ["zendesk", "intercom", "freshdesk", "slack"],
    defaultRole: "support",
    mode: "dynamicWorkspace",
  },
  finance: {
    id: "finance",
    label: "Finance",
    shortLabel: "Finance",
    description: "Finance operations, invoicing, and revenue analytics",
    icon: "💰",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "finance",
    suggestedConnectors: ["stripe", "quickbooks", "xero", "hubspot"],
    defaultRole: "finance",
    mode: "dynamicWorkspace",
  },
  legal: {
    id: "legal",
    label: "Legal",
    shortLabel: "Legal",
    description: "Contracts, compliance, and legal workflows",
    icon: "⚖️",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "bizops",
    suggestedConnectors: ["docu-sign", "notion", "google-drive"],
    defaultRole: "legal",
    mode: "dynamicWorkspace",
  },
  hr: {
    id: "hr",
    label: "People & Culture",
    shortLabel: "HR",
    description: "Team management, hiring, and people analytics",
    icon: "👥",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "hr",
    suggestedConnectors: ["bamboohr", "greenhouse", "slack", "google-workspace"],
    defaultRole: "hr",
    mode: "dynamicWorkspace",
  },
  tech: {
    id: "tech",
    label: "Engineering",
    shortLabel: "Tech",
    description: "Projects, tasks, docs, and knowledge for engineering teams",
    icon: "💻",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "tech",
    suggestedConnectors: ["jira", "github", "slack", "linear"],
    defaultRole: "developer",
    mode: "dynamicWorkspace",
  },
  "custom-dynamic": {
    id: "custom-dynamic",
    label: "Custom Workspace",
    shortLabel: "Custom",
    description: "Dynamic hanging-garden modules workspace",
    icon: "🧩",
    gradient: "from-[#3F5185] to-[#1E2A4A]",
    accentColor: "var(--iw-primary)",
    spineProjection: "bizops",
    suggestedConnectors: [],
    defaultRole: "admin",
    mode: "dynamicWorkspace",
  },
};

export const domainOrder: DomainId[] = [
  "integratewise-apac",
  "personal",
  "account-success",
  "revops",
  "salesops",
  "marketing",
  "support",
  "finance",
  "legal",
  "hr",
  "tech",
  "custom-dynamic",
];

export interface DomainNavItem {
  id: string;
  label: string;
  icon: string; // lucide icon name or emoji
  badge?: string;
}
