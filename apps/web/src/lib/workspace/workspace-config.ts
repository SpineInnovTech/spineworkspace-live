/**
 * Generic Workspace Configuration Layer
 *
 * One registry maps any department + industry to:
 * - entity schema/fields
 * - stages/statuses
 * - columns/projection
 * - operations
 * - default views
 *
 * Every domain surface derives from these configs.
 * No per-department .tsx workspaces beyond the registry.
 */

import type {
  BusinessObjectType,
  ColumnDef,
  WorkspaceOperation,
  Decision,
  TimelineEntry,
  Relationship,
  EvidenceItem,
  ProviderMapping,
  TwinContext,
  AttentionState,
} from "@/lib/workspace/business-object";

// ─── Entity Field Schema ──────────────────────────────────────────────────────

export type FieldType =
  | "text"
  | "number"
  | "currency"
  | "percent"
  | "date"
  | "select"
  | "multiselect"
  | "boolean";

export interface EntityFieldSchema {
  id: string;
  label: string;
  fieldType: FieldType;
  options?: string[];
  sortable?: boolean;
  width?: string;
  align?: "left" | "center" | "right";
}

// ─── Stage / Status Schema ────────────────────────────────────────────────────

export interface WorkspaceStage {
  id: string;
  label: string;
  color: string;
  order: number;
  description?: string;
  wipLimit?: number;
}

// ─── View Schema ─────────────────────────────────────────────────────────────

export type WorkspaceViewMode = "kanban" | "table" | "list";

export interface WorkspaceViewSchema {
  mode: WorkspaceViewMode;
  label: string;
  icon?: string;
  defaultSort?: { column: string; direction: "asc" | "desc" };
  columns?: ColumnDef[];
  stages?: WorkspaceStage[];
}

// ─── Workspace Configuration ─────────────────────────────────────────────────

export interface WorkspaceConfig {
  department: string;
  industry: string;
  label: string;
  description: string;
  objectType: BusinessObjectType;
  fields: EntityFieldSchema[];
  stages?: WorkspaceStage[];
  views: WorkspaceViewSchema[];
  operationFamilies: string[];
  defaultAttentionState: AttentionState;
  relatedTypes?: { type: BusinessObjectType; label: string }[];
}

// ─── 12 Department × N Industry Registry ────────────────────────────────────

export const WORKSPACE_CONFIGS: WorkspaceConfig[] = [
  // 1. Sales
  {
    department: "sales",
    industry: "general",
    label: "Sales",
    description: "Pipeline · Deals · Contacts · Activities",
    objectType: "opportunity",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Name", fieldType: "text", sortable: true, width: "2fr" },
      { id: "accountName", label: "Account", fieldType: "text", sortable: true },
      {
        id: "stage",
        label: "Stage",
        fieldType: "select",
        options: ["Discovery", "Demo", "Proposal", "Negotiation", "Closed Won", "Closed Lost"],
        width: "120px",
      },
      {
        id: "amount",
        label: "Amount",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      {
        id: "probability",
        label: "Probability",
        fieldType: "percent",
        sortable: true,
        align: "right",
        width: "80px",
      },
      { id: "ownerName", label: "Owner", fieldType: "text", width: "120px" },
      { id: "closeDate", label: "Close Date", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "daysSinceLastActivity",
        label: "Stale(d)",
        fieldType: "number",
        sortable: true,
        align: "right",
        width: "80px",
      },
    ],
    stages: [
      { id: "prospect", label: "Prospect", color: "#6b7280", order: 0, description: "New lead" },
      {
        id: "qualify",
        label: "Qualify",
        color: "#b8943f",
        order: 1,
        description: "Needs analysis",
      },
      {
        id: "proposal",
        label: "Proposal",
        color: "#3b82f6",
        order: 2,
        description: "Proposal sent",
      },
      {
        id: "negotiate",
        label: "Negotiate",
        color: "#8b5cf6",
        order: 3,
        description: "Terms discussed",
      },
      {
        id: "closed-won",
        label: "Closed Won",
        color: "#22c55e",
        order: 4,
        description: "Deal won",
      },
      {
        id: "closed-lost",
        label: "Closed Lost",
        color: "#ef4444",
        order: 5,
        description: "Deal lost",
      },
    ],
    views: [
      { mode: "kanban", label: "Pipeline" },
      { mode: "table", label: "Deals", defaultSort: { column: "amount", direction: "desc" } },
      { mode: "table", label: "Contacts", defaultSort: { column: "leadScore", direction: "desc" } },
      { mode: "list", label: "Activities" },
    ],
    operationFamilies: [
      "communication",
      "collaboration",
      "productivity",
      "documents",
      "business",
      "ai",
    ],
    relatedTypes: [
      { type: "customer", label: "Customers" },
      { type: "ticket", label: "Tickets" },
      { type: "contract", label: "Contracts" },
    ],
  },

  // 2. Service / Customer Success
  {
    department: "service",
    industry: "general",
    label: "Service",
    description: "Tickets · Incidents · CSAT · Responses",
    objectType: "ticket",
    defaultAttentionState: "assist",
    fields: [
      { id: "name", label: "Ticket", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Open", "Pending", "Resolved", "Closed"],
        width: "120px",
      },
      {
        id: "priority",
        label: "Priority",
        fieldType: "select",
        options: ["low", "medium", "high", "critical"],
        width: "100px",
      },
      { id: "assignee", label: "Owner", fieldType: "text", width: "120px" },
      { id: "customerName", label: "Customer", fieldType: "text" },
      { id: "createdAt", label: "Opened", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "slaMinutes",
        label: "SLA(min)",
        fieldType: "number",
        sortable: true,
        align: "right",
        width: "80px",
      },
    ],
    stages: [
      { id: "open", label: "Open", color: "#ef4444", order: 0 },
      { id: "in_progress", label: "In Progress", color: "#f97316", order: 1 },
      { id: "pending", label: "Pending", color: "#eab308", order: 2 },
      { id: "resolved", label: "Resolved", color: "#22c55e", order: 3 },
      { id: "closed", label: "Closed", color: "#6b7280", order: 4 },
    ],
    views: [
      { mode: "kanban", label: "Board" },
      { mode: "table", label: "Tickets", defaultSort: { column: "createdAt", direction: "desc" } },
      { mode: "list", label: "Incidents" },
    ],
    operationFamilies: ["communication", "collaboration", "productivity", "documents", "ai"],
    relatedTypes: [
      { type: "customer", label: "Customers" },
      { type: "task", label: "Tasks" },
    ],
  },

  // 3. Marketing
  {
    department: "marketing",
    industry: "general",
    label: "Marketing",
    description: "Campaigns · Leads · MQLs · Channel ROI",
    objectType: "campaign",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Campaign", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Draft", "Active", "Paused", "Complete"],
        width: "120px",
      },
      {
        id: "channel",
        label: "Channel",
        fieldType: "select",
        options: ["Email", "Social", "Paid", "SEO", "Events"],
        width: "120px",
      },
      {
        id: "budget",
        label: "Budget",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      {
        id: "spend",
        label: "Spend",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      {
        id: "mql",
        label: "MQLs",
        fieldType: "number",
        sortable: true,
        align: "right",
        width: "80px",
      },
      { id: "startDate", label: "Start", fieldType: "date", width: "100px" },
    ],
    stages: [
      { id: "draft", label: "Draft", color: "#94a3b8", order: 0 },
      { id: "active", label: "Active", color: "#3b82f6", order: 1 },
      { id: "paused", label: "Paused", color: "#f59e0b", order: 2 },
      { id: "complete", label: "Complete", color: "#22c55e", order: 3 },
    ],
    views: [
      { mode: "kanban", label: "Campaigns" },
      { mode: "table", label: "Performance", defaultSort: { column: "mql", direction: "desc" } },
    ],
    operationFamilies: ["communication", "collaboration", "documents", "business", "ai"],
    relatedTypes: [
      { type: "lead", label: "Leads" },
      { type: "opportunity", label: "Opportunities" },
    ],
  },

  // 4. Finance
  {
    department: "finance",
    industry: "general",
    label: "Finance",
    description: "Invoices · P&L · Cash · Vendors",
    objectType: "invoice",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Invoice", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Draft", "Sent", "Paid", "Overdue", "Void"],
        width: "120px",
      },
      {
        id: "amount",
        label: "Amount",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      { id: "dueDate", label: "Due", fieldType: "date", sortable: true, width: "100px" },
      { id: "customerName", label: "Customer", fieldType: "text", width: "120px" },
      {
        id: "category",
        label: "Category",
        fieldType: "select",
        options: ["Revenue", "Expense", "Tax", "Payroll"],
        width: "120px",
      },
    ],
    stages: [
      { id: "draft", label: "Draft", color: "#94a3b8", order: 0 },
      { id: "pending", label: "Pending", color: "#f59e0b", order: 1 },
      { id: "paid", label: "Paid", color: "#22c55e", order: 2 },
      { id: "overdue", label: "Overdue", color: "#ef4444", order: 3 },
    ],
    views: [
      { mode: "kanban", label: "Invoices" },
      { mode: "table", label: "Ledger", defaultSort: { column: "dueDate", direction: "asc" } },
    ],
    operationFamilies: ["communication", "documents", "business", "ai"],
    relatedTypes: [
      { type: "vendor", label: "Vendors" },
      { type: "contract", label: "Contracts" },
    ],
  },

  // 5. Customer Success / Account Success
  {
    department: "customer-success",
    industry: "general",
    label: "Customer Success",
    description: "Accounts · Health · Renewals · QBRs",
    objectType: "customer",
    defaultAttentionState: "assist",
    fields: [
      { id: "name", label: "Account", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "health",
        label: "Health",
        fieldType: "select",
        options: ["green", "yellow", "red"],
        width: "100px",
        align: "center",
      },
      {
        id: "arr",
        label: "ARR",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      { id: "renewalDate", label: "Renewal", fieldType: "date", sortable: true, width: "100px" },
      { id: "csm", label: "CSM", fieldType: "text", width: "120px" },
      {
        id: "nps",
        label: "NPS",
        fieldType: "number",
        sortable: true,
        align: "right",
        width: "80px",
      },
    ],
    stages: [
      { id: "onboarding", label: "Onboarding", color: "#3b82f6", order: 0 },
      { id: "adoption", label: "Adoption", color: "#10b981", order: 1 },
      { id: "value", label: "Value", color: "#22c55e", order: 2 },
      { id: "renewal", label: "Renewal", color: "#f59e0b", order: 3 },
      { id: "churn", label: "Churn", color: "#ef4444", order: 4 },
    ],
    views: [
      { mode: "kanban", label: "Accounts" },
      { mode: "table", label: "Accounts", defaultSort: { column: "arr", direction: "desc" } },
    ],
    operationFamilies: ["communication", "collaboration", "productivity", "business", "ai"],
    relatedTypes: [
      { type: "opportunity", label: "Expansion" },
      { type: "ticket", label: "Support" },
      { type: "task", label: "Tasks" },
    ],
  },

  // 6. RevOps
  {
    department: "revops",
    industry: "general",
    label: "RevOps",
    description: "Revenue attribution · forecasts · bookings",
    objectType: "opportunity",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Source", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "amount",
        label: "Bookings",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      {
        id: "stage",
        label: "Status",
        fieldType: "select",
        options: ["Pipeline", "Booked", "Recognized"],
        width: "120px",
      },
      { id: "department", label: "Dept", fieldType: "text", width: "120px" },
      { id: "region", label: "Region", fieldType: "text", width: "100px" },
    ],
    stages: [
      { id: "pipeline", label: "Pipeline", color: "#6b7280", order: 0 },
      { id: "booked", label: "Booked", color: "#3b82f6", order: 1 },
      { id: "recognized", label: "Recognized", color: "#22c55e", order: 2 },
    ],
    views: [
      { mode: "kanban", label: "Revenue" },
      { mode: "table", label: "Bookings", defaultSort: { column: "amount", direction: "desc" } },
    ],
    operationFamilies: ["business", "ai"],
    relatedTypes: [
      { type: "opportunity", label: "Opportunities" },
      { type: "customer", label: "Customers" },
    ],
  },

  // 7. Product Engineering
  {
    department: "product-engineering",
    industry: "general",
    label: "Product Engineering",
    description: "Roadmap · Issues · Sprints · Launch",
    objectType: "project",
    defaultAttentionState: "assist",
    fields: [
      { id: "name", label: "Project", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Backlog", "Planned", "In Sprint", "Blocked", "Shipped"],
        width: "120px",
      },
      {
        id: "priority",
        label: "Priority",
        fieldType: "select",
        options: ["low", "medium", "high", "critical"],
        width: "100px",
      },
      { id: "owner", label: "Owner", fieldType: "text", width: "120px" },
      { id: "dueDate", label: "ETA", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "health",
        label: "Health",
        fieldType: "select",
        options: ["green", "yellow", "red"],
        width: "100px",
        align: "center",
      },
    ],
    stages: [
      { id: "backlog", label: "Backlog", color: "#94a3b8", order: 0 },
      { id: "planned", label: "Planned", color: "#3b82f6", order: 1 },
      { id: "in_sprint", label: "In Sprint", color: "#8b5cf6", order: 2 },
      { id: "blocked", label: "Blocked", color: "#ef4444", order: 3 },
      { id: "shipped", label: "Shipped", color: "#22c55e", order: 4 },
    ],
    views: [
      { mode: "kanban", label: "Roadmap" },
      { mode: "table", label: "Initiatives", defaultSort: { column: "dueDate", direction: "asc" } },
    ],
    operationFamilies: [
      "communication",
      "collaboration",
      "productivity",
      "documents",
      "business",
      "ai",
    ],
    relatedTypes: [
      { type: "task", label: "Tasks" },
      { type: "document", label: "Docs" },
      { type: "risk", label: "Risks" },
    ],
  },

  // 8. Procurement / Supply Chain
  {
    department: "procurement",
    industry: "general",
    label: "Procurement",
    description: "Purchase orders · Vendors · Spend · Contracts",
    objectType: "vendor",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Vendor", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Prospect", "Engaged", "Preferred", "Retired"],
        width: "120px",
      },
      {
        id: "category",
        label: "Category",
        fieldType: "select",
        options: ["Raw Material", "Components", "Services", "Software", "Logistics"],
        width: "120px",
      },
      {
        id: "spend",
        label: "Spend",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      {
        id: "contractEnd",
        label: "Contract End",
        fieldType: "date",
        sortable: true,
        width: "100px",
      },
      {
        id: "leadTime",
        label: "Lead Time(d)",
        fieldType: "number",
        sortable: true,
        align: "right",
        width: "80px",
      },
    ],
    stages: [
      { id: "prospect", label: "Prospect", color: "#6b7280", order: 0 },
      { id: "engaged", label: "Engaged", color: "#3b82f6", order: 1 },
      { id: "preferred", label: "Preferred", color: "#22c55e", order: 2 },
      { id: "retired", label: "Retired", color: "#ef4444", order: 3 },
    ],
    views: [
      { mode: "kanban", label: "Vendors" },
      { mode: "table", label: "Spend", defaultSort: { column: "spend", direction: "desc" } },
    ],
    operationFamilies: ["communication", "collaboration", "business", "documents"],
    relatedTypes: [
      { type: "contract", label: "Contracts" },
      { type: "invoice", label: "Invoices" },
    ],
  },

  // 9. IT / Admin
  {
    department: "it-admin",
    industry: "general",
    label: "IT Admin",
    description: "Assets · Access · Incidents · Vendors",
    objectType: "project",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Asset", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Requested", "Provisioned", "Active", "Maintenance", "Retired"],
        width: "120px",
      },
      {
        id: "category",
        label: "Type",
        fieldType: "select",
        options: ["Hardware", "Software", "Access", "Seat"],
        width: "120px",
      },
      { id: "owner", label: "Owner", fieldType: "text", width: "120px" },
      {
        id: "cost",
        label: "Cost",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
      { id: "renewal", label: "Renewal", fieldType: "date", sortable: true, width: "100px" },
    ],
    stages: [
      { id: "requested", label: "Requested", color: "#6b7280", order: 0 },
      { id: "provisioned", label: "Provisioned", color: "#3b82f6", order: 1 },
      { id: "active", label: "Active", color: "#22c55e", order: 2 },
      { id: "maintenance", label: "Maintenance", color: "#f59e0b", order: 3 },
      { id: "retired", label: "Retired", color: "#ef4444", order: 4 },
    ],
    views: [
      { mode: "kanban", label: "Assets" },
      { mode: "table", label: "Inventory", defaultSort: { column: "cost", direction: "desc" } },
    ],
    operationFamilies: ["communication", "collaboration", "productivity", "business", "ai"],
    relatedTypes: [
      { type: "task", label: "Tickets" },
      { type: "vendor", label: "Vendors" },
    ],
  },

  // 10. BizOps
  {
    department: "bizops",
    industry: "general",
    label: "BizOps",
    description: "Processes · Risks · KPIs · Decisions",
    objectType: "risk",
    defaultAttentionState: "assist",
    fields: [
      { id: "name", label: "Risk/Decision", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Open", "Watching", "Mitigated", "Closed"],
        width: "120px",
      },
      {
        id: "severity",
        label: "Severity",
        fieldType: "select",
        options: ["low", "medium", "high", "critical"],
        width: "100px",
      },
      { id: "owner", label: "Owner", fieldType: "text", width: "120px" },
      { id: "dueDate", label: "Review Date", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "impact",
        label: "Impact($)",
        fieldType: "currency",
        sortable: true,
        align: "right",
        width: "100px",
      },
    ],
    stages: [
      { id: "open", label: "Open", color: "#ef4444", order: 0 },
      { id: "watching", label: "Watching", color: "#f59e0b", order: 1 },
      { id: "mitigated", label: "Mitigated", color: "#22c55e", order: 2 },
      { id: "closed", label: "Closed", color: "#6b7280", order: 3 },
    ],
    views: [
      { mode: "kanban", label: "Risk/Decision Board" },
      { mode: "table", label: "Register", defaultSort: { column: "impact", direction: "desc" } },
    ],
    operationFamilies: ["communication", "collaboration", "business", "ai"],
    relatedTypes: [
      { type: "project", label: "Initiatives" },
      { type: "risk", label: "Risks" },
    ],
  },

  // 11. Personal / Executive
  {
    department: "personal",
    industry: "general",
    label: "Personal",
    description: "Tasks · Events · Documents · Bookmarks",
    objectType: "task",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Task", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Todo", "In Progress", "Done", "Archived"],
        width: "120px",
      },
      { id: "dueDate", label: "Due", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "priority",
        label: "Priority",
        fieldType: "select",
        options: ["low", "medium", "high"],
        width: "100px",
      },
      { id: "project", label: "Project", fieldType: "text", width: "120px" },
    ],
    stages: [
      { id: "todo", label: "Todo", color: "#6b7280", order: 0 },
      { id: "in_progress", label: "In Progress", color: "#3b82f6", order: 1 },
      { id: "done", label: "Done", color: "#22c55e", order: 2 },
    ],
    views: [
      { mode: "kanban", label: "Board" },
      { mode: "table", label: "Tasks", defaultSort: { column: "dueDate", direction: "asc" } },
      { mode: "list", label: "Calendar" },
    ],
    operationFamilies: ["communication", "collaboration", "productivity", "documents"],
    relatedTypes: [
      { type: "event", label: "Events" },
      { type: "document", label: "Docs" },
    ],
  },

  // 12. Student-Teacher
  {
    department: "student-teacher",
    industry: "education",
    label: "Learning",
    description: "Courses · Assignments · Submissions · Grades",
    objectType: "task",
    defaultAttentionState: "observe",
    fields: [
      { id: "name", label: "Assignment", fieldType: "text", sortable: true, width: "2fr" },
      {
        id: "status",
        label: "Status",
        fieldType: "select",
        options: ["Assigned", "In Progress", "Submitted", "Graded"],
        width: "120px",
      },
      { id: "course", label: "Course", fieldType: "text", width: "120px" },
      { id: "dueDate", label: "Due", fieldType: "date", sortable: true, width: "100px" },
      {
        id: "score",
        label: "Score",
        fieldType: "percent",
        sortable: true,
        align: "right",
        width: "80px",
      },
      { id: "student", label: "Student", fieldType: "text", width: "120px" },
    ],
    stages: [
      { id: "open", label: "Open", color: "#6b7280", order: 0 },
      { id: "in_progress", label: "In Progress", color: "#3b82f6", order: 1 },
      { id: "submitted", label: "Submitted", color: "#f59e0b", order: 2 },
      { id: "graded", label: "Graded", color: "#22c55e", order: 3 },
    ],
    views: [
      { mode: "kanban", label: "Assignments" },
      { mode: "table", label: "Grades", defaultSort: { column: "dueDate", direction: "asc" } },
    ],
    operationFamilies: ["communication", "collaboration", "documents", "business"],
    relatedTypes: [
      { type: "document", label: "Docs" },
      { type: "event", label: "Classes" },
    ],
  },
];

export function getWorkspaceConfig(
  department: string,
  industry = "general"
): WorkspaceConfig | undefined {
  return WORKSPACE_CONFIGS.find(
    (config) => config.department === department && config.industry === industry
  );
}

export function getWorkspaceConfigs(): WorkspaceConfig[] {
  return WORKSPACE_CONFIGS;
}
