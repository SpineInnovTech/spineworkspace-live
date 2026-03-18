/**
 * Hanging-Garden Module Registry & Mock Data Bindings
 *
 * All module definitions, packs, and Spine-projected mock data live here.
 * Design tokens come from utils/colors.ts — no hard-coded colors.
 */

import type { WorkspaceModule, ModulePack, UserWorkspaceLayout } from "../domain-types";

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE REGISTRY — every pluggable section in the hanging garden
// ═══════════════════════════════════════════════════════════════════════════════

export const MODULE_REGISTRY: WorkspaceModule[] = [
  // ── Strategic Hub §17.5 (Rule 14 trackable) ──
  {
    id: "strategic-hub",
    label: "Strategic Hub",
    icon: "Target",
    description: "Goals and metrics for tracking outcomes.",
    sizeHint: "card",
    dataKey: "strategic-hub",
    domainTags: ["personal", "cs", "sales", "ops", "revops"],
  },
  // ── Productivity ──
  {
    id: "task-tracker",
    label: "Task Tracker",
    icon: "CheckSquare",
    description: "Personal and team tasks with status tracking, priorities, and due dates.",
    sizeHint: "card",
    dataKey: "tasks",
    domainTags: ["personal", "cs", "sales", "ops"],
  },
  {
    id: "activity-feed",
    label: "Activity Feed",
    icon: "Activity",
    description: "Real-time stream of events across all connected integrations.",
    sizeHint: "panel",
    dataKey: "activity",
    domainTags: ["personal", "cs", "sales", "ops"],
  },
  {
    id: "quick-notes",
    label: "Quick Notes",
    icon: "StickyNote",
    description: "Capture ideas, meeting notes, and action items on the fly.",
    sizeHint: "card",
    dataKey: "notes",
    domainTags: ["personal"],
  },
  {
    id: "calendar-glance",
    label: "Calendar At-a-Glance",
    icon: "Calendar",
    description: "Today's meetings and upcoming events pulled from connected calendars.",
    sizeHint: "card",
    dataKey: "calendar",
    domainTags: ["personal", "cs", "sales"],
  },

  // ── Sales & Revenue ──
  {
    id: "revenue-chart",
    label: "Revenue Overview",
    icon: "TrendingUp",
    description: "ARR waterfall, MRR trend, and net revenue retention at a glance.",
    sizeHint: "full-width",
    dataKey: "revenue",
    roleConstraints: ["admin", "business-ops", "sales"],
    domainTags: ["revops", "sales"],
  },
  {
    id: "recent-deals",
    label: "Recent Deals",
    icon: "Handshake",
    description: "Active pipeline deals with stage, value, and next steps.",
    sizeHint: "panel",
    dataKey: "deals",
    roleConstraints: ["admin", "business-ops", "sales"],
    domainTags: ["sales", "revops"],
  },
  {
    id: "pipeline-snapshot",
    label: "Pipeline Snapshot",
    icon: "BarChart3",
    description: "Visual breakdown of pipeline by stage with weighted values.",
    sizeHint: "card",
    dataKey: "pipeline",
    roleConstraints: ["admin", "business-ops", "sales"],
    domainTags: ["sales", "revops"],
  },
  {
    id: "quota-tracker",
    label: "Quota Tracker",
    icon: "Target",
    description: "Rep-level quota attainment for the current period.",
    sizeHint: "panel",
    dataKey: "quotas",
    roleConstraints: ["admin", "business-ops", "sales"],
    domainTags: ["sales", "revops"],
  },
  {
    id: "forecast-summary",
    label: "Forecast Summary",
    icon: "LineChart",
    description: "Quarterly forecast with commit, best-case, and pipeline coverage.",
    sizeHint: "card",
    dataKey: "forecast",
    roleConstraints: ["admin", "business-ops", "sales"],
    domainTags: ["revops", "sales"],
  },

  // ── Customer Success ──
  {
    id: "account-health",
    label: "Account Health",
    icon: "HeartPulse",
    description: "Health scores, risk indicators, and engagement trends for key accounts.",
    sizeHint: "panel",
    dataKey: "accountHealth",
    roleConstraints: ["admin", "business-ops", "success"],
    domainTags: ["cs"],
  },
  {
    id: "renewal-radar",
    label: "Renewal Radar",
    icon: "RefreshCw",
    description: "Upcoming renewals with risk flags and revenue impact.",
    sizeHint: "card",
    dataKey: "renewals",
    roleConstraints: ["admin", "business-ops", "success"],
    domainTags: ["cs", "revops"],
  },
  {
    id: "ticket-queue",
    label: "Ticket Queue",
    icon: "Ticket",
    description: "Open support tickets grouped by priority and SLA status.",
    sizeHint: "card",
    dataKey: "tickets",
    roleConstraints: ["admin", "business-ops", "success"],
    domainTags: ["cs"],
  },

  // ── Marketing ──
  {
    id: "campaign-performance",
    label: "Campaign Performance",
    icon: "Megaphone",
    description: "Active campaigns with conversion rates, spend, and ROI.",
    sizeHint: "panel",
    dataKey: "campaigns",
    roleConstraints: ["admin", "business-ops", "marketing"],
    domainTags: ["marketing", "revops"],
  },
  {
    id: "lead-funnel",
    label: "Lead Funnel",
    icon: "Filter",
    description: "Lead pipeline from MQL to SQL with conversion metrics.",
    sizeHint: "card",
    dataKey: "leads",
    roleConstraints: ["admin", "business-ops", "marketing", "sales"],
    domainTags: ["marketing", "sales"],
  },

  // ── Operations ──
  {
    id: "integration-status",
    label: "Integration Status",
    icon: "Plug",
    description: "Health and sync status of all connected integrations.",
    sizeHint: "card",
    dataKey: "integrations",
    roleConstraints: ["admin", "business-ops"],
    domainTags: ["ops"],
  },
  {
    id: "kpi-scorecard",
    label: "KPI Scorecard",
    icon: "Gauge",
    description: "Key operational metrics with targets, trends, and RAG status.",
    sizeHint: "full-width",
    dataKey: "kpis",
    roleConstraints: ["admin", "business-ops"],
    domainTags: ["ops", "revops"],
  },
  {
    id: "team-overview",
    label: "Team Overview",
    icon: "Users",
    description: "Headcount, roles, and team structure at a glance.",
    sizeHint: "card",
    dataKey: "team",
    roleConstraints: ["admin", "business-ops"],
    domainTags: ["ops"],
  },
  {
    id: "approval-queue",
    label: "Approval Queue",
    icon: "ClipboardCheck",
    description: "Pending approval requests across vendors, spend, and access.",
    sizeHint: "card",
    dataKey: "approvals",
    roleConstraints: ["admin", "business-ops"],
    domainTags: ["ops"],
  },
];

// ═══════════════════════════════════════════════════════════════════════════════
// MODULE PACKS — curated groups of modules per department / use-case
// ═══════════════════════════════════════════════════════════════════════════════

export const MODULE_PACKS: Record<string, ModulePack> = {
  founderPack: {
    id: "founderPack",
    label: "Founder / Executive",
    modules: [
      "revenue-chart",
      "kpi-scorecard",
      "pipeline-snapshot",
      "account-health",
      "forecast-summary",
      "team-overview",
      "activity-feed",
    ],
  },
  salesPack: {
    id: "salesPack",
    label: "Sales",
    modules: [
      "recent-deals",
      "pipeline-snapshot",
      "quota-tracker",
      "forecast-summary",
      "lead-funnel",
      "activity-feed",
      "calendar-glance",
      "task-tracker",
    ],
  },
  csPack: {
    id: "csPack",
    label: "Customer Success",
    modules: [
      "account-health",
      "renewal-radar",
      "ticket-queue",
      "activity-feed",
      "task-tracker",
      "calendar-glance",
      "quick-notes",
    ],
  },
  revopsPack: {
    id: "revopsPack",
    label: "Revenue Operations",
    modules: [
      "revenue-chart",
      "pipeline-snapshot",
      "quota-tracker",
      "forecast-summary",
      "campaign-performance",
      "lead-funnel",
      "kpi-scorecard",
    ],
  },
  marketingPack: {
    id: "marketingPack",
    label: "Marketing",
    modules: [
      "campaign-performance",
      "lead-funnel",
      "activity-feed",
      "task-tracker",
      "calendar-glance",
    ],
  },
  personalPack: {
    id: "personalPack",
    label: "Personal Productivity",
    modules: ["task-tracker", "calendar-glance", "quick-notes", "activity-feed"],
  },
};

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE → DEFAULT PACK MAPPING
// ═══════════════════════════════════════════════════════════════════════════════

export const ROLE_TO_PACK: Record<string, string> = {
  admin: "founderPack",
  "business-ops": "founderPack",
  sales: "salesPack",
  success: "csPack",
  marketing: "marketingPack",
  developer: "personalPack",
  tech: "personalPack",
  support: "csPack",
  finance: "founderPack",
  legal: "founderPack",
  hr: "founderPack",
};

export function getDefaultPackForRole(role: string): ModulePack {
  const packId = ROLE_TO_PACK[role] || "personalPack";
  return MODULE_PACKS[packId];
}

export function getDefaultLayoutForRole(role: string): UserWorkspaceLayout {
  const pack = getDefaultPackForRole(role);
  return {
    baseSections: ["header", "summary"],
    attachedModules: [...pack.modules],
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK SPINE DATA PROJECTIONS — keyed by module dataKey
// ═══════════════════════════════════════════════════════════════════════════════

export interface TaskItem {
  id: string;
  title: string;
  status: "todo" | "in-progress" | "done";
  priority: "high" | "medium" | "low";
  dueDate: string;
  assignee: string;
}

export interface ActivityItem {
  id: string;
  type: "email" | "call" | "meeting" | "deal" | "ticket" | "system";
  title: string;
  timestamp: string;
  actor: string;
  source: string;
}

export interface NoteItem {
  id: string;
  title: string;
  excerpt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  duration: string;
  attendees: number;
  type: "meeting" | "call" | "webinar" | "internal";
}

export interface DealItem {
  id: string;
  name: string;
  account: string;
  stage: string;
  amount: number;
  probability: number;
  closeDate: string;
  owner: string;
  daysInStage: number;
}

export interface PipelineStage {
  stage: string;
  count: number;
  value: number;
  weightedValue: number;
}

export interface QuotaItem {
  rep: string;
  quota: number;
  closed: number;
  pipeline: number;
  attainment: number;
}

export interface ForecastData {
  period: string;
  commit: number;
  bestCase: number;
  pipeline: number;
  closedWon: number;
  target: number;
  confidence: number;
}

export interface AccountHealthItem {
  id: string;
  name: string;
  healthScore: number;
  trend: "up" | "down" | "stable";
  riskLevel: "low" | "medium" | "high" | "critical";
  arr: number;
  renewalDate: string;
  csm: string;
}

export interface RenewalItem {
  id: string;
  account: string;
  arr: number;
  renewalDate: string;
  daysUntilRenewal: number;
  risk: "low" | "medium" | "high";
  likelihood: number;
}

export interface TicketItem {
  id: string;
  title: string;
  priority: "P1" | "P2" | "P3" | "P4";
  status: "open" | "in-progress" | "waiting" | "resolved";
  account: string;
  slaRemaining: string;
  assignee: string;
}

export interface CampaignItem {
  id: string;
  name: string;
  type: string;
  status: "active" | "completed" | "paused";
  sent: number;
  conversions: number;
  conversionRate: number;
  revenue: number;
}

export interface LeadItem {
  id: string;
  name: string;
  company: string;
  score: number;
  status: "new" | "contacted" | "qualified" | "sql";
  source: string;
  assignee: string;
}

export interface IntegrationItem {
  id: string;
  name: string;
  status: "healthy" | "warning" | "error" | "offline";
  lastSync: string;
  recordsSynced: number;
  category: string;
}

export interface KPIItem {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: number;
  status: "on-track" | "at-risk" | "behind" | "improving";
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  team: string;
  status: "active" | "away" | "offline";
  location: string;
}

export interface ApprovalItem {
  id: string;
  title: string;
  type: "spend" | "vendor" | "access";
  requestor: string;
  amount?: number;
  status: "pending" | "approved" | "denied";
  createdAt: string;
}

export interface RevenueData {
  month: string;
  arr: number;
  mrr: number;
  newBiz: number;
  expansion: number;
  churn: number;
}

// ── Mock Data ──

export const MOCK_TASKS: TaskItem[] = [
  {
    id: "t1",
    title: "Prepare QBR deck for TechServe",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-03-10",
    assignee: "Priya S.",
  },
  {
    id: "t2",
    title: "Review DataDog renewal proposal",
    status: "todo",
    priority: "high",
    dueDate: "2026-03-11",
    assignee: "Rajesh M.",
  },
  {
    id: "t3",
    title: "Update CRM fields for Q1 forecast",
    status: "todo",
    priority: "medium",
    dueDate: "2026-03-12",
    assignee: "Vikram R.",
  },
  {
    id: "t4",
    title: "Follow up with FinanceFlow champion",
    status: "in-progress",
    priority: "high",
    dueDate: "2026-03-09",
    assignee: "Anjali P.",
  },
  {
    id: "t5",
    title: "Document Unified Intelligence Layer migration steps",
    status: "done",
    priority: "low",
    dueDate: "2026-03-08",
    assignee: "Arun K.",
  },
  {
    id: "t6",
    title: "Schedule product demo for HealthTech",
    status: "todo",
    priority: "medium",
    dueDate: "2026-03-13",
    assignee: "Arun K.",
  },
];

export const MOCK_ACTIVITY: ActivityItem[] = [
  {
    id: "a1",
    type: "deal",
    title: "EduSpark Growth Plan moved to Closed Won",
    timestamp: "2 min ago",
    actor: "Priya S.",
    source: "Salesforce",
  },
  {
    id: "a2",
    type: "email",
    title: "Follow-up sent to Arjun Mehta @ TechServe",
    timestamp: "15 min ago",
    actor: "Priya S.",
    source: "Gmail",
  },
  {
    id: "a3",
    type: "ticket",
    title: "P1 ticket opened: FinanceFlow sync error",
    timestamp: "28 min ago",
    actor: "System",
    source: "Zendesk",
  },
  {
    id: "a4",
    type: "meeting",
    title: "QBR scheduled with CloudBridge APAC",
    timestamp: "1h ago",
    actor: "Arun K.",
    source: "Calendly",
  },
  {
    id: "a5",
    type: "system",
    title: "Jira integration schema drift auto-corrected",
    timestamp: "2h ago",
    actor: "UIL",
    source: "SSOT",
  },
  {
    id: "a6",
    type: "call",
    title: "Discovery call completed with DataVault",
    timestamp: "3h ago",
    actor: "Anjali P.",
    source: "Salesforce",
  },
  {
    id: "a7",
    type: "deal",
    title: "RetailNest Onboarding moved to Implementation",
    timestamp: "5h ago",
    actor: "Rajesh M.",
    source: "HubSpot",
  },
];

export const MOCK_NOTES: NoteItem[] = [
  {
    id: "n1",
    title: "Q1 Strategy Brainstorm",
    excerpt:
      "Focus areas: APAC expansion, vertical SaaS integrations, and self-serve onboarding...",
    updatedAt: "Today 9:15 AM",
  },
  {
    id: "n2",
    title: "FinanceFlow Rescue Plan",
    excerpt:
      "Key risks: champion silent, 3 P1 tickets, payment issues. Proposed actions: exec alignment call...",
    updatedAt: "Yesterday 4:30 PM",
  },
  {
    id: "n3",
    title: "Product Roadmap Notes",
    excerpt:
      "Unified Intelligence Layer migration timeline, hanging-garden modules, dynamic workspace rollout...",
    updatedAt: "Mar 7, 2026",
  },
];

export const MOCK_CALENDAR: CalendarEvent[] = [
  {
    id: "c1",
    title: "Standup — APAC Team",
    time: "9:00 AM",
    duration: "15 min",
    attendees: 6,
    type: "internal",
  },
  {
    id: "c2",
    title: "QBR Prep — TechServe",
    time: "10:30 AM",
    duration: "45 min",
    attendees: 3,
    type: "internal",
  },
  {
    id: "c3",
    title: "Product Demo — HealthTech",
    time: "11:30 AM",
    duration: "45 min",
    attendees: 5,
    type: "meeting",
  },
  {
    id: "c4",
    title: "Pipeline Review",
    time: "2:00 PM",
    duration: "30 min",
    attendees: 4,
    type: "internal",
  },
  {
    id: "c5",
    title: "Exec Check-in — FinanceFlow",
    time: "3:30 PM",
    duration: "30 min",
    attendees: 2,
    type: "call",
  },
];

export const MOCK_DEALS: DealItem[] = [
  {
    id: "d1",
    name: "TechServe Enterprise Expansion",
    account: "TechServe India",
    stage: "Negotiate",
    amount: 180000,
    probability: 80,
    closeDate: "2026-03-20",
    owner: "Priya S.",
    daysInStage: 8,
  },
  {
    id: "d2",
    name: "HealthTech Platform Migration",
    account: "HealthTech Innovations",
    stage: "Proposal",
    amount: 210000,
    probability: 75,
    closeDate: "2026-03-25",
    owner: "Arun K.",
    daysInStage: 5,
  },
  {
    id: "d3",
    name: "CloudBridge APAC Renewal",
    account: "CloudBridge APAC",
    stage: "Qualify",
    amount: 280000,
    probability: 60,
    closeDate: "2026-03-28",
    owner: "Vikram R.",
    daysInStage: 12,
  },
  {
    id: "d4",
    name: "DataVault Security Suite",
    account: "DataVault Australia",
    stage: "Prospect",
    amount: 120000,
    probability: 35,
    closeDate: "2026-04-15",
    owner: "Anjali P.",
    daysInStage: 3,
  },
  {
    id: "d5",
    name: "FinanceFlow Rescue Package",
    account: "FinanceFlow Solutions",
    stage: "Negotiate",
    amount: 155000,
    probability: 50,
    closeDate: "2026-04-01",
    owner: "Rajesh M.",
    daysInStage: 15,
  },
];

export const MOCK_PIPELINE: PipelineStage[] = [
  { stage: "Prospect", count: 4, value: 480000, weightedValue: 168000 },
  { stage: "Qualify", count: 3, value: 560000, weightedValue: 336000 },
  { stage: "Proposal", count: 2, value: 390000, weightedValue: 292500 },
  { stage: "Negotiate", count: 3, value: 515000, weightedValue: 386250 },
  { stage: "Closed Won", count: 2, value: 163000, weightedValue: 163000 },
];

export const MOCK_QUOTAS: QuotaItem[] = [
  { rep: "Priya S.", quota: 400000, closed: 68000, pipeline: 390000, attainment: 17 },
  { rep: "Arun K.", quota: 300000, closed: 0, pipeline: 490000, attainment: 0 },
  { rep: "Rajesh M.", quota: 200000, closed: 95000, pipeline: 155000, attainment: 47.5 },
  { rep: "Anjali P.", quota: 250000, closed: 0, pipeline: 120000, attainment: 0 },
  { rep: "Vikram R.", quota: 250000, closed: 0, pipeline: 280000, attainment: 0 },
];

export const MOCK_FORECAST: ForecastData = {
  period: "Q1 2026",
  commit: 850000,
  bestCase: 1080000,
  pipeline: 1230000,
  closedWon: 163000,
  target: 950000,
  confidence: 78,
};

export const MOCK_ACCOUNT_HEALTH: AccountHealthItem[] = [
  {
    id: "ah1",
    name: "TechServe India",
    healthScore: 92,
    trend: "up",
    riskLevel: "low",
    arr: 185000,
    renewalDate: "2026-08-15",
    csm: "Anjali P.",
  },
  {
    id: "ah2",
    name: "CloudBridge APAC",
    healthScore: 78,
    trend: "stable",
    riskLevel: "medium",
    arr: 280000,
    renewalDate: "2026-06-30",
    csm: "Anjali P.",
  },
  {
    id: "ah3",
    name: "FinanceFlow Solutions",
    healthScore: 34,
    trend: "down",
    riskLevel: "critical",
    arr: 155000,
    renewalDate: "2026-04-10",
    csm: "Anjali P.",
  },
  {
    id: "ah4",
    name: "DataVault Australia",
    healthScore: 85,
    trend: "up",
    riskLevel: "low",
    arr: 120000,
    renewalDate: "2026-09-01",
    csm: "Mei L.",
  },
  {
    id: "ah5",
    name: "RetailNest Pte Ltd",
    healthScore: 70,
    trend: "down",
    riskLevel: "medium",
    arr: 95000,
    renewalDate: "2026-07-20",
    csm: "Mei L.",
  },
];

export const MOCK_RENEWALS: RenewalItem[] = [
  {
    id: "r1",
    account: "FinanceFlow Solutions",
    arr: 155000,
    renewalDate: "2026-04-10",
    daysUntilRenewal: 32,
    risk: "high",
    likelihood: 45,
  },
  {
    id: "r2",
    account: "CloudBridge APAC",
    arr: 280000,
    renewalDate: "2026-06-30",
    daysUntilRenewal: 113,
    risk: "medium",
    likelihood: 72,
  },
  {
    id: "r3",
    account: "RetailNest Pte Ltd",
    arr: 95000,
    renewalDate: "2026-07-20",
    daysUntilRenewal: 133,
    risk: "medium",
    likelihood: 68,
  },
  {
    id: "r4",
    account: "TechServe India",
    arr: 185000,
    renewalDate: "2026-08-15",
    daysUntilRenewal: 159,
    risk: "low",
    likelihood: 95,
  },
];

export const MOCK_TICKETS: TicketItem[] = [
  {
    id: "tk1",
    title: "API sync failure — duplicate records",
    priority: "P1",
    status: "open",
    account: "FinanceFlow Solutions",
    slaRemaining: "2h",
    assignee: "Rajesh M.",
  },
  {
    id: "tk2",
    title: "OAuth token expired — Salesforce",
    priority: "P1",
    status: "in-progress",
    account: "FinanceFlow Solutions",
    slaRemaining: "4h",
    assignee: "Arun K.",
  },
  {
    id: "tk3",
    title: "Dashboard loading slow for large datasets",
    priority: "P2",
    status: "open",
    account: "CloudBridge APAC",
    slaRemaining: "18h",
    assignee: "Vikram R.",
  },
  {
    id: "tk4",
    title: "Custom field mapping request",
    priority: "P3",
    status: "waiting",
    account: "RetailNest Pte Ltd",
    slaRemaining: "3d",
    assignee: "Priya S.",
  },
  {
    id: "tk5",
    title: "Report export formatting issue",
    priority: "P3",
    status: "open",
    account: "TechServe India",
    slaRemaining: "2d",
    assignee: "Deepak J.",
  },
];

export const MOCK_CAMPAIGNS: CampaignItem[] = [
  {
    id: "cm1",
    name: "APAC Growth Webinar Q1",
    type: "Webinar",
    status: "active",
    sent: 5200,
    conversions: 166,
    conversionRate: 3.2,
    revenue: 42000,
  },
  {
    id: "cm2",
    name: "Product Launch — Enterprise",
    type: "Multi-Channel",
    status: "active",
    sent: 12000,
    conversions: 336,
    conversionRate: 2.8,
    revenue: 85000,
  },
  {
    id: "cm3",
    name: "Customer Success Stories",
    type: "Content",
    status: "completed",
    sent: 8500,
    conversions: 349,
    conversionRate: 4.1,
    revenue: 38000,
  },
  {
    id: "cm4",
    name: "LinkedIn Thought Leadership",
    type: "Social",
    status: "active",
    sent: 0,
    conversions: 84,
    conversionRate: 2.0,
    revenue: 18000,
  },
];

export const MOCK_LEADS: LeadItem[] = [
  {
    id: "l1",
    name: "Vikram Desai",
    company: "AcmeCorp India",
    score: 82,
    status: "qualified",
    source: "organic",
    assignee: "Priya S.",
  },
  {
    id: "l2",
    name: "Michelle Tan",
    company: "NexGen Singapore",
    score: 68,
    status: "contacted",
    source: "paid",
    assignee: "Arun K.",
  },
  {
    id: "l3",
    name: "James Wright",
    company: "AuTech Australia",
    score: 91,
    status: "qualified",
    source: "referral",
    assignee: "Vikram R.",
  },
  {
    id: "l4",
    name: "Neha Gupta",
    company: "StartupX",
    score: 55,
    status: "new",
    source: "event",
    assignee: "Anjali P.",
  },
];

export const MOCK_INTEGRATIONS: IntegrationItem[] = [
  {
    id: "i1",
    name: "Salesforce",
    status: "healthy",
    lastSync: "2 min ago",
    recordsSynced: 12480,
    category: "CRM",
  },
  {
    id: "i2",
    name: "HubSpot",
    status: "healthy",
    lastSync: "5 min ago",
    recordsSynced: 8320,
    category: "CRM",
  },
  {
    id: "i3",
    name: "Jira",
    status: "warning",
    lastSync: "15 min ago",
    recordsSynced: 3240,
    category: "Project Management",
  },
  {
    id: "i4",
    name: "Slack",
    status: "healthy",
    lastSync: "1 min ago",
    recordsSynced: 0,
    category: "Communication",
  },
  {
    id: "i5",
    name: "Stripe",
    status: "error",
    lastSync: "1h ago",
    recordsSynced: 1890,
    category: "Payments",
  },
  {
    id: "i6",
    name: "Google Workspace",
    status: "healthy",
    lastSync: "3 min ago",
    recordsSynced: 4560,
    category: "Productivity",
  },
];

export const MOCK_KPIS: KPIItem[] = [
  {
    id: "k1",
    name: "Operational Health Score",
    value: 87,
    target: 90,
    unit: "%",
    trend: 2.3,
    status: "on-track",
  },
  {
    id: "k2",
    name: "Integration Uptime",
    value: 99.7,
    target: 99.9,
    unit: "%",
    trend: -0.1,
    status: "at-risk",
  },
  {
    id: "k3",
    name: "Net Revenue Retention",
    value: 112,
    target: 110,
    unit: "%",
    trend: 4,
    status: "on-track",
  },
  {
    id: "k4",
    name: "Mean Time to Resolution",
    value: 4.2,
    target: 3.0,
    unit: "hrs",
    trend: -0.8,
    status: "improving",
  },
  {
    id: "k5",
    name: "Customer Satisfaction",
    value: 4.6,
    target: 4.5,
    unit: "/5",
    trend: 0.2,
    status: "on-track",
  },
  {
    id: "k6",
    name: "Pipeline Coverage Ratio",
    value: 1.5,
    target: 2.0,
    unit: "x",
    trend: -0.3,
    status: "at-risk",
  },
];

export const MOCK_TEAM: TeamMember[] = [
  {
    id: "tm1",
    name: "Arun Kumar",
    role: "VP Engineering",
    team: "Engineering",
    status: "active",
    location: "Mumbai",
  },
  {
    id: "tm2",
    name: "Priya Sharma",
    role: "Ops Manager",
    team: "Revenue Operations",
    status: "active",
    location: "Mumbai",
  },
  {
    id: "tm3",
    name: "Rajesh Menon",
    role: "Senior Analyst",
    team: "Business Intelligence",
    status: "away",
    location: "Mumbai",
  },
  {
    id: "tm4",
    name: "Anjali Patel",
    role: "CS Lead",
    team: "Customer Success",
    status: "active",
    location: "Mumbai",
  },
  {
    id: "tm5",
    name: "Vikram Rao",
    role: "Sales Rep",
    team: "Sales",
    status: "active",
    location: "Mumbai",
  },
  {
    id: "tm6",
    name: "Mei Lin Chen",
    role: "Regional Admin",
    team: "Operations",
    status: "active",
    location: "Singapore",
  },
  {
    id: "tm7",
    name: "James Mitchell",
    role: "Regional Admin",
    team: "Operations",
    status: "offline",
    location: "Sydney",
  },
  {
    id: "tm8",
    name: "Deepak Joshi",
    role: "Marketing Manager",
    team: "Marketing",
    status: "active",
    location: "Mumbai",
  },
];

export const MOCK_APPROVALS: ApprovalItem[] = [
  {
    id: "ap1",
    title: "DataDog Contract Renewal",
    type: "spend",
    requestor: "Rajesh Menon",
    amount: 42000,
    status: "pending",
    createdAt: "2026-03-08T10:00:00Z",
  },
  {
    id: "ap2",
    title: "Mixpanel Vendor Onboarding",
    type: "vendor",
    requestor: "Priya Sharma",
    amount: 18000,
    status: "approved",
    createdAt: "2026-03-06T09:00:00Z",
  },
  {
    id: "ap3",
    title: "Revenue Field Access — CS Lead",
    type: "access",
    requestor: "Anjali Patel",
    status: "pending",
    createdAt: "2026-03-09T09:30:00Z",
  },
];

export const MOCK_REVENUE: RevenueData[] = [
  { month: "Oct", arr: 1350000, mrr: 112500, newBiz: 45000, expansion: 18000, churn: -12000 },
  { month: "Nov", arr: 1401000, mrr: 116750, newBiz: 38000, expansion: 25000, churn: -12000 },
  { month: "Dec", arr: 1445000, mrr: 120417, newBiz: 32000, expansion: 22000, churn: -10000 },
  { month: "Jan", arr: 1508000, mrr: 125667, newBiz: 68000, expansion: 15000, churn: -20000 },
  { month: "Feb", arr: 1603000, mrr: 133583, newBiz: 95000, expansion: 20000, churn: -20000 },
  { month: "Mar", arr: 1781000, mrr: 148417, newBiz: 0, expansion: 178000, churn: 0 },
];

// ═══════════════════════════════════════════════════════════════════════════════
// DATA ACCESSOR — returns mock data for a given dataKey
// ═══════════════════════════════════════════════════════════════════════════════

export function getModuleData(dataKey: string): any {
  const DATA_MAP: Record<string, any> = {
    tasks: MOCK_TASKS,
    activity: MOCK_ACTIVITY,
    notes: MOCK_NOTES,
    calendar: MOCK_CALENDAR,
    deals: MOCK_DEALS,
    pipeline: MOCK_PIPELINE,
    quotas: MOCK_QUOTAS,
    forecast: MOCK_FORECAST,
    revenue: MOCK_REVENUE,
    accountHealth: MOCK_ACCOUNT_HEALTH,
    renewals: MOCK_RENEWALS,
    tickets: MOCK_TICKETS,
    campaigns: MOCK_CAMPAIGNS,
    leads: MOCK_LEADS,
    integrations: MOCK_INTEGRATIONS,
    kpis: MOCK_KPIS,
    team: MOCK_TEAM,
    approvals: MOCK_APPROVALS,
  };
  return DATA_MAP[dataKey] ?? null;
}
