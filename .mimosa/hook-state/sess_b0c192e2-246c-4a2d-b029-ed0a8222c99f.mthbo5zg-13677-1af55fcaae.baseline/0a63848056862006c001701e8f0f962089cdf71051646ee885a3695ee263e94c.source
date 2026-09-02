/**
 * IntegrateWise — Canonical Projection Schema
 *
 * The workbench uses the canonical user-facing projection matrix from the
 * Spine documentation pack. These are projection types over shared truth,
 * not separate databases.
 */

export type DepartmentId =
  | "executive"
  | "customer-success"
  | "sales"
  | "support"
  | "project-management"
  | "marketing"
  | "business-operations"
  | "technology"
  | "hr"
  | "finance"
  | "legal"
  | "personal";

export type WorkbenchTab = {
  id: string;
  label: string;
  iconName: string;
};

export type ToolBadge = {
  name: string;
  category:
    | "CRM"
    | "Finance"
    | "Support"
    | "Productivity"
    | "Marketing"
    | "HR"
    | "Dev"
    | "Analytics"
    | "Comms";
  status: "active" | "connected" | "pending";
};

export type DepartmentDef = {
  id: DepartmentId;
  workbenchLabel: string;
  description: string;
  tabs: WorkbenchTab[];
  tools: ToolBadge[];
  twinCapabilities: string[];
  crossFunctional: DepartmentId[];
  primaryMetrics: {
    label: string;
    value: string;
    delta?: string;
    trend?: "up" | "down";
    hint?: string;
  }[];
};

export const DEPARTMENTS: DepartmentDef[] = [
  {
    id: "executive",
    workbenchLabel: "Founder / Executive Workbench",
    description:
      "Company objectives, decisions, risks, cash, product delivery, customers, hiring, and approvals across the full operating graph.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "objectives", label: "Objectives", iconName: "Target" },
      { id: "decisions", label: "Decisions", iconName: "Lightbulb" },
      { id: "risks", label: "Risks", iconName: "AlertTriangle" },
      { id: "finance", label: "Cash & Runway", iconName: "Landmark" },
      { id: "portfolio", label: "Portfolio", iconName: "BriefcaseBusiness" },
      { id: "hiring", label: "Hiring", iconName: "Users" },
      { id: "board", label: "Board Pack", iconName: "Presentation" },
    ],
    tools: [
      { name: "Salesforce", category: "CRM", status: "active" },
      { name: "NetSuite", category: "Finance", status: "active" },
      { name: "Workday", category: "HR", status: "active" },
      { name: "Datadog", category: "Analytics", status: "active" },
      { name: "Notion", category: "Productivity", status: "active" },
      { name: "Tableau", category: "Analytics", status: "connected" },
    ],
    twinCapabilities: [
      "okr.progress.summarize",
      "board.brief.generate",
      "risk.escalate.flag",
      "cross_dept.synthesis",
      "narrative.generate",
    ],
    crossFunctional: [
      "sales",
      "customer-success",
      "project-management",
      "business-operations",
      "technology",
      "finance",
      "hr",
      "legal",
      "marketing",
    ],
    primaryMetrics: [
      { label: "ARR", value: "$12.4M", delta: "+18%", trend: "up", hint: "vs same period LY" },
      {
        label: "Company Health",
        value: "78/100",
        delta: "+5",
        trend: "up",
        hint: "Twin composite",
      },
      { label: "OKR Completion", value: "62%", hint: "Q3 through week 6" },
      { label: "Key Risks", value: "3", hint: "1 critical, 2 moderate" },
    ],
  },
  {
    id: "customer-success",
    workbenchLabel: "Customer Success Workbench",
    description:
      "Accounts, health, success plans, adoption, support context, renewals, expansion, and commitments in one Entity360 surface.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "accounts", label: "Accounts", iconName: "Building2" },
      { id: "health", label: "Health Scores", iconName: "Activity" },
      { id: "success-plans", label: "Success Plans", iconName: "Target" },
      { id: "renewals", label: "Renewals", iconName: "RefreshCw" },
      { id: "qbrs", label: "QBRs", iconName: "Calendar" },
      { id: "commitments", label: "Commitments", iconName: "CheckSquare" },
      { id: "analytics", label: "Analytics", iconName: "BarChart3" },
    ],
    tools: [
      { name: "Gainsight", category: "CRM", status: "active" },
      { name: "Salesforce", category: "CRM", status: "active" },
      { name: "Zendesk", category: "Support", status: "active" },
      { name: "Slack", category: "Comms", status: "active" },
      { name: "Mixpanel", category: "Analytics", status: "connected" },
      { name: "Notion", category: "Productivity", status: "active" },
    ],
    twinCapabilities: [
      "customer.health.calculate",
      "renewal.plan.generate",
      "escalation.summarize",
      "qbr.draft",
      "churn.risk.predict",
    ],
    crossFunctional: ["sales", "support", "technology", "finance"],
    primaryMetrics: [
      { label: "Managed Accounts", value: "84", hint: "across 3 segments" },
      { label: "Avg Health Score", value: "82", delta: "+4", trend: "up", hint: "30-day trend" },
      { label: "Open Escalations", value: "2", delta: "-3", trend: "down", hint: "vs last week" },
      { label: "NPS (Quarter)", value: "61", delta: "+7", trend: "up", hint: "vs Q2" },
    ],
  },
  {
    id: "sales",
    workbenchLabel: "Sales Workbench",
    description:
      "Accounts, contacts, leads, opportunities, discovery, proposals, forecast, and handover across CRM and commercial systems.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "pipeline", label: "Pipeline", iconName: "GitBranch" },
      { id: "accounts", label: "Accounts", iconName: "Building2" },
      { id: "contacts", label: "Contacts", iconName: "Users" },
      { id: "opportunities", label: "Opportunities", iconName: "Target" },
      { id: "forecast", label: "Forecast", iconName: "TrendingUp" },
      { id: "handover", label: "Handover", iconName: "ArrowRightLeft" },
      { id: "analytics", label: "Analytics", iconName: "BarChart3" },
    ],
    tools: [
      { name: "Salesforce", category: "CRM", status: "active" },
      { name: "HubSpot", category: "CRM", status: "active" },
      { name: "Stripe", category: "Finance", status: "connected" },
      { name: "Google Calendar", category: "Comms", status: "active" },
      { name: "Gong", category: "Analytics", status: "active" },
      { name: "DocuSign", category: "Productivity", status: "connected" },
    ],
    twinCapabilities: [
      "deal.health.score",
      "proposal.draft.generate",
      "forecast.generate",
      "next_action.suggest",
      "handover.prepare",
    ],
    crossFunctional: ["marketing", "customer-success", "finance", "legal"],
    primaryMetrics: [
      { label: "Open Pipeline", value: "$4.2M", delta: "+9%", trend: "up", hint: "vs last month" },
      {
        label: "Closed This Quarter",
        value: "$1.9M",
        delta: "+14%",
        trend: "up",
        hint: "vs Q2 pace",
      },
      { label: "Forecast Accuracy", value: "94%", hint: "trailing 2 quarters" },
      { label: "Deals Stalled", value: "5", delta: "-2", trend: "down", hint: "Twin monitored" },
    ],
  },
  {
    id: "support",
    workbenchLabel: "Support Workbench",
    description:
      "Cases, SLA state, escalations, incident linkage, resolutions, and knowledge across the support stack.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "queue", label: "Ticket Queue", iconName: "ListChecks" },
      { id: "sla", label: "SLA Status", iconName: "Clock" },
      { id: "escalations", label: "Escalations", iconName: "AlertTriangle" },
      { id: "knowledge", label: "Knowledge", iconName: "BookOpen" },
      { id: "incidents", label: "Incidents", iconName: "ShieldAlert" },
      { id: "csat", label: "CSAT", iconName: "Star" },
      { id: "analytics", label: "Analytics", iconName: "BarChart3" },
    ],
    tools: [
      { name: "Zendesk", category: "Support", status: "active" },
      { name: "Intercom", category: "Support", status: "active" },
      { name: "Freshdesk", category: "Support", status: "connected" },
      { name: "Confluence", category: "Productivity", status: "active" },
      { name: "Loom", category: "Comms", status: "active" },
      { name: "Slack", category: "Comms", status: "active" },
    ],
    twinCapabilities: [
      "ticket.triage.auto",
      "reply.draft.suggest",
      "kb.article.generate",
      "csat.predict",
      "escalation.route",
    ],
    crossFunctional: ["customer-success", "technology", "project-management"],
    primaryMetrics: [
      { label: "Open Tickets", value: "142", delta: "-18", trend: "down", hint: "vs yesterday" },
      {
        label: "First Response",
        value: "4.2 min",
        delta: "-1.1 min",
        trend: "down",
        hint: "improving",
      },
      { label: "CSAT (7-day)", value: "92%", delta: "+3%", trend: "up", hint: "vs last week" },
      { label: "SLA Breaches", value: "2", delta: "-5", trend: "down", hint: "vs daily avg" },
    ],
  },
  {
    id: "project-management",
    workbenchLabel: "Project Management Workbench",
    description:
      "Initiatives, projects, milestones, dependencies, capacity, risks, and delivery reviews across workstreams.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "initiatives", label: "Initiatives", iconName: "Flag" },
      { id: "projects", label: "Projects", iconName: "FolderKanban" },
      { id: "milestones", label: "Milestones", iconName: "Milestone" },
      { id: "dependencies", label: "Dependencies", iconName: "GitBranch" },
      { id: "capacity", label: "Capacity", iconName: "Gauge" },
      { id: "risks", label: "Risks", iconName: "AlertTriangle" },
      { id: "reviews", label: "Reviews", iconName: "ClipboardList" },
    ],
    tools: [
      { name: "Asana", category: "Productivity", status: "active" },
      { name: "Linear", category: "Dev", status: "active" },
      { name: "Jira", category: "Dev", status: "active" },
      { name: "Notion", category: "Productivity", status: "active" },
      { name: "Slack", category: "Comms", status: "active" },
      { name: "Google Calendar", category: "Comms", status: "connected" },
    ],
    twinCapabilities: [
      "initiative.status.summarize",
      "dependency.risk.detect",
      "capacity.plan",
      "delivery.review.prepare",
      "timeline.shift.impact",
    ],
    crossFunctional: ["technology", "business-operations", "executive"],
    primaryMetrics: [
      { label: "Active Initiatives", value: "18", hint: "across product and ops" },
      {
        label: "On-track Milestones",
        value: "74%",
        delta: "+6%",
        trend: "up",
        hint: "weekly health",
      },
      {
        label: "Blocked Dependencies",
        value: "7",
        delta: "-2",
        trend: "down",
        hint: "needs follow-up",
      },
      { label: "Capacity Utilization", value: "81%", hint: "rolling 2 weeks" },
    ],
  },
  {
    id: "marketing",
    workbenchLabel: "Marketing Workbench",
    description:
      "Segments, message house, campaigns, GTM, content, channels, events, attribution, and launch readiness.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "campaigns", label: "Campaigns", iconName: "Megaphone" },
      { id: "content", label: "Content", iconName: "FileText" },
      { id: "segments", label: "Segments", iconName: "Users" },
      { id: "channels", label: "Channels", iconName: "Share2" },
      { id: "events", label: "Events", iconName: "Calendar" },
      { id: "attribution", label: "Attribution", iconName: "GitBranch" },
      { id: "analytics", label: "Analytics", iconName: "BarChart3" },
    ],
    tools: [
      { name: "HubSpot", category: "Marketing", status: "active" },
      { name: "Marketo", category: "Marketing", status: "connected" },
      { name: "Google Ads", category: "Marketing", status: "active" },
      { name: "Semrush", category: "Analytics", status: "active" },
      { name: "Webflow", category: "Productivity", status: "active" },
      { name: "Mailchimp", category: "Comms", status: "connected" },
    ],
    twinCapabilities: [
      "campaign.performance.summarize",
      "content.brief.generate",
      "launch.readiness.score",
      "ab_test.recommend",
      "seo.audit.run",
    ],
    crossFunctional: ["sales", "project-management", "legal"],
    primaryMetrics: [
      { label: "MQLs This Month", value: "342", delta: "+18%", trend: "up", hint: "vs last month" },
      { label: "Campaigns Active", value: "14", hint: "across 4 channels" },
      { label: "CAC (Blended)", value: "$186", delta: "-8%", trend: "down", hint: "improving" },
      {
        label: "Pipeline Influenced",
        value: "$1.1M",
        delta: "+22%",
        trend: "up",
        hint: "attributed Q3",
      },
    ],
  },
  {
    id: "business-operations",
    workbenchLabel: "Business Operations Workbench",
    description:
      "Processes, requests, cadence, vendors, controls, cross-team actions, and operational closure.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "processes", label: "Processes", iconName: "Workflow" },
      { id: "requests", label: "Requests", iconName: "Inbox" },
      { id: "cadence", label: "Cadence", iconName: "CalendarDays" },
      { id: "vendors", label: "Vendors", iconName: "Building2" },
      { id: "controls", label: "Controls", iconName: "ShieldCheck" },
      { id: "closures", label: "Closure", iconName: "CheckSquare" },
      { id: "analytics", label: "Analytics", iconName: "BarChart3" },
    ],
    tools: [
      { name: "NetSuite", category: "Finance", status: "active" },
      { name: "Asana", category: "Productivity", status: "active" },
      { name: "Zapier", category: "Dev", status: "active" },
      { name: "Snowflake", category: "Analytics", status: "connected" },
      { name: "Workday", category: "HR", status: "connected" },
      { name: "ServiceNow", category: "Support", status: "active" },
    ],
    twinCapabilities: [
      "exception.auto.resolve",
      "workflow.optimize",
      "request.route.recommend",
      "vendor.health.score",
      "closure.checklist.generate",
    ],
    crossFunctional: ["finance", "technology", "hr", "legal", "executive"],
    primaryMetrics: [
      { label: "Active Workflows", value: "36", hint: "across 6 pipelines" },
      { label: "Exceptions Today", value: "4", delta: "-6", trend: "down", hint: "vs daily avg" },
      { label: "Data Freshness", value: "99.2%", hint: "within SLA" },
      {
        label: "Auto-Resolved",
        value: "87%",
        delta: "+5%",
        trend: "up",
        hint: "by Twin this month",
      },
    ],
  },
  {
    id: "technology",
    workbenchLabel: "Technology Workbench",
    description:
      "Repositories, issues, pull requests, releases, deployments, services, incidents, architecture, and platform health.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "repositories", label: "Repositories", iconName: "Github" },
      { id: "issues", label: "Issues", iconName: "Bug" },
      { id: "pull-requests", label: "Pull Requests", iconName: "GitPullRequest" },
      { id: "releases", label: "Releases", iconName: "Rocket" },
      { id: "deployments", label: "Deployments", iconName: "Server" },
      { id: "incidents", label: "Incidents", iconName: "ShieldAlert" },
      { id: "architecture", label: "Architecture", iconName: "Network" },
    ],
    tools: [
      { name: "GitHub", category: "Dev", status: "active" },
      { name: "Linear", category: "Dev", status: "active" },
      { name: "Datadog", category: "Analytics", status: "active" },
      { name: "PagerDuty", category: "Comms", status: "active" },
      { name: "Vercel", category: "Dev", status: "connected" },
      { name: "Jira", category: "Dev", status: "active" },
    ],
    twinCapabilities: [
      "incident.triage.assist",
      "pr.review.summarize",
      "deploy.risk.flag",
      "architecture.change.assess",
      "alert.noise.reduce",
    ],
    crossFunctional: ["project-management", "support", "business-operations", "executive"],
    primaryMetrics: [
      { label: "Open PRs", value: "24", hint: "awaiting review" },
      {
        label: "Deploy Freq",
        value: "4.2 / day",
        delta: "+0.8",
        trend: "up",
        hint: "trailing 7 days",
      },
      { label: "MTTR", value: "18 min", delta: "-6 min", trend: "down", hint: "improving" },
      { label: "Service Health", value: "99.94%", hint: "last 30 days" },
    ],
  },
  {
    id: "hr",
    workbenchLabel: "Human Resources Workbench",
    description:
      "Employees, candidates, onboarding, performance, access assignments, policies, and offboarding.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "employees", label: "Employees", iconName: "Users" },
      { id: "candidates", label: "Candidates", iconName: "UserPlus" },
      { id: "onboarding", label: "Onboarding", iconName: "Rocket" },
      { id: "performance", label: "Performance", iconName: "TrendingUp" },
      { id: "access", label: "Access Lifecycle", iconName: "KeyRound" },
      { id: "policies", label: "Policies", iconName: "ShieldCheck" },
      { id: "offboarding", label: "Offboarding", iconName: "UserMinus" },
    ],
    tools: [
      { name: "Workday", category: "HR", status: "active" },
      { name: "Greenhouse", category: "HR", status: "active" },
      { name: "Lattice", category: "HR", status: "active" },
      { name: "Slack", category: "Comms", status: "active" },
      { name: "Rippling", category: "HR", status: "connected" },
      { name: "Leapsome", category: "HR", status: "connected" },
    ],
    twinCapabilities: [
      "job.description.draft",
      "candidate.screen.assist",
      "onboarding.plan.generate",
      "perf.review.summarize",
      "attrition.predict",
    ],
    crossFunctional: ["executive", "finance", "legal", "business-operations"],
    primaryMetrics: [
      { label: "Headcount", value: "187", delta: "+12", trend: "up", hint: "vs last quarter" },
      { label: "Open Reqs", value: "23", hint: "across 6 depts" },
      {
        label: "Time to Hire",
        value: "28 days",
        delta: "-4 days",
        trend: "down",
        hint: "improving",
      },
      { label: "eNPS", value: "54", delta: "+8", trend: "up", hint: "latest pulse" },
    ],
  },
  {
    id: "finance",
    workbenchLabel: "Finance Workbench",
    description:
      "Budgets, expenses, invoices, payments, cash, runway, forecast, controls, and financial approvals.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "budgets", label: "Budgets", iconName: "Wallet" },
      { id: "expenses", label: "Expenses", iconName: "Receipt" },
      { id: "invoices", label: "Invoices", iconName: "FileText" },
      { id: "cash", label: "Cash & Runway", iconName: "Banknote" },
      { id: "forecast", label: "Forecast", iconName: "TrendingUp" },
      { id: "controls", label: "Controls", iconName: "ShieldCheck" },
      { id: "approvals", label: "Approvals", iconName: "BadgeCheck" },
    ],
    tools: [
      { name: "NetSuite", category: "Finance", status: "active" },
      { name: "Stripe", category: "Finance", status: "active" },
      { name: "QuickBooks", category: "Finance", status: "connected" },
      { name: "Avalara", category: "Finance", status: "active" },
      { name: "Expensify", category: "Finance", status: "connected" },
      { name: "Coupa", category: "Finance", status: "active" },
    ],
    twinCapabilities: [
      "budget.variance.explain",
      "invoice.anomaly.flag",
      "forecast.generate",
      "close.checklist.generate",
      "cash.runway.project",
    ],
    crossFunctional: ["sales", "customer-success", "business-operations", "legal", "executive"],
    primaryMetrics: [
      { label: "ARR", value: "$12.4M", delta: "+18%", trend: "up", hint: "vs same period LY" },
      { label: "Invoices Pending", value: "14", hint: "$186K outstanding" },
      { label: "Close Completion", value: "78%", hint: "Day 4 of 7" },
      { label: "Budget Variance", value: "-2.1%", hint: "within tolerance" },
    ],
  },
  {
    id: "legal",
    workbenchLabel: "Legal Workbench",
    description:
      "Contracts, obligations, policies, compliance, evidence, exceptions, signatures, and legal review.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "contracts", label: "Contracts", iconName: "FileSignature" },
      { id: "obligations", label: "Obligations", iconName: "ListChecks" },
      { id: "policies", label: "Policies", iconName: "ShieldCheck" },
      { id: "compliance", label: "Compliance", iconName: "Scale" },
      { id: "exceptions", label: "Exceptions", iconName: "AlertTriangle" },
      { id: "signatures", label: "Signatures", iconName: "PenSquare" },
      { id: "evidence", label: "Evidence", iconName: "ScrollText" },
    ],
    tools: [
      { name: "DocuSign", category: "Productivity", status: "active" },
      { name: "Ironclad", category: "Productivity", status: "active" },
      { name: "Diligent", category: "Productivity", status: "connected" },
      { name: "Carta", category: "Finance", status: "active" },
      { name: "Juro", category: "Productivity", status: "connected" },
      { name: "Clio", category: "Productivity", status: "active" },
    ],
    twinCapabilities: [
      "contract.extract.terms",
      "compliance.gap.identify",
      "matter.summarize",
      "renewal.flag",
      "risk.score.legal",
    ],
    crossFunctional: ["sales", "finance", "hr", "executive", "business-operations"],
    primaryMetrics: [
      { label: "Active Contracts", value: "312", hint: "across 6 types" },
      { label: "Expiring 90 Days", value: "18", delta: "+3", trend: "up", hint: "needs review" },
      { label: "Compliance Score", value: "96%", delta: "+2%", trend: "up", hint: "vs last audit" },
      { label: "Open Matters", value: "7", hint: "2 high priority" },
    ],
  },
  {
    id: "personal",
    workbenchLabel: "Personal Workbench",
    description:
      "Private goals, tasks, calendar, notes, documents, preferences, and user-scoped continuity with permitted organizational context.",
    tabs: [
      { id: "overview", label: "Overview", iconName: "LayoutDashboard" },
      { id: "tasks", label: "Tasks", iconName: "CheckSquare" },
      { id: "calendar", label: "Calendar", iconName: "Calendar" },
      { id: "notes", label: "Notes", iconName: "ScrollText" },
      { id: "documents", label: "Documents", iconName: "FileText" },
      { id: "goals", label: "Goals", iconName: "Target" },
      { id: "memory", label: "Memory", iconName: "Brain" },
      { id: "preferences", label: "Preferences", iconName: "Settings2" },
    ],
    tools: [
      { name: "Google Workspace", category: "Productivity", status: "active" },
      { name: "Slack", category: "Comms", status: "active" },
      { name: "Notion", category: "Productivity", status: "active" },
      { name: "GitHub", category: "Dev", status: "connected" },
      { name: "Calendar", category: "Comms", status: "active" },
      { name: "Drive", category: "Productivity", status: "connected" },
    ],
    twinCapabilities: [
      "task.plan.suggest",
      "meeting.brief.prepare",
      "note.organize",
      "personal.memory.recall",
      "focus.mode.recommend",
    ],
    crossFunctional: ["executive", "customer-success", "sales", "technology"],
    primaryMetrics: [
      { label: "Tasks Open", value: "18", hint: "across private scopes" },
      { label: "This Week Focus", value: "6 priorities", hint: "user-managed" },
      { label: "Meetings Today", value: "4", hint: "calendar connected" },
      { label: "Memory Candidates", value: "3", hint: "awaiting your review" },
    ],
  },
];

export const DEPT_MAP = Object.fromEntries(
  DEPARTMENTS.map((department) => [department.id, department])
) as Record<DepartmentId, DepartmentDef>;

export const ROLE_TO_DEPARTMENT: Record<string, DepartmentId> = {
  "Account Executive": "sales",
  "Sales Manager": "sales",
  "SDR / BDR": "sales",
  "VP of Sales": "sales",
  "Revenue Operations": "sales",
  "Customer Success Manager": "customer-success",
  "Account Manager": "customer-success",
  "Renewals Manager": "customer-success",
  "Marketing Manager": "marketing",
  "Demand Gen": "marketing",
  "Content Manager": "marketing",
  CMO: "marketing",
  "Product Manager": "project-management",
  "Product Designer": "project-management",
  CPO: "project-management",
  "Software Engineer": "technology",
  "Engineering Manager": "technology",
  "DevOps / SRE": "technology",
  CTO: "technology",
  "Project Manager": "project-management",
  "Program Manager": "project-management",
  "Operations Analyst": "business-operations",
  "RevOps Manager": "business-operations",
  COO: "business-operations",
  "Finance Manager": "finance",
  CFO: "finance",
  Controller: "finance",
  "HR Business Partner": "hr",
  "Talent Acquisition": "hr",
  "Chief People Officer": "hr",
  "General Counsel": "legal",
  "Legal Counsel": "legal",
  "Compliance Manager": "legal",
  "Support Engineer": "support",
  "Support Manager": "support",
  "Customer Support": "support",
  "Partner Manager": "sales",
  "Alliance Manager": "sales",
  "VP Partnerships": "sales",
  CEO: "executive",
  Founder: "executive",
  "Chief of Staff": "executive",
  "Independent Operator": "personal",
};

export const TOOL_CATEGORY_COLORS: Record<string, string> = {
  CRM: "bg-sky-500/15 text-sky-300 border-sky-500/25",
  Finance: "bg-emerald-500/15 text-emerald-300 border-emerald-500/25",
  Support: "bg-violet-500/15 text-violet-300 border-violet-500/25",
  Productivity: "bg-amber-500/15 text-amber-300 border-amber-500/25",
  Marketing: "bg-rose-500/15 text-rose-300 border-rose-500/25",
  HR: "bg-pink-500/15 text-pink-300 border-pink-500/25",
  Dev: "bg-blue-500/15 text-blue-300 border-blue-500/25",
  Analytics: "bg-orange-500/15 text-orange-300 border-orange-500/25",
  Comms: "bg-teal-500/15 text-teal-300 border-teal-500/25",
};
