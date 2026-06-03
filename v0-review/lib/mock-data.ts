import type {
  Signal,
  PriorityItem,
  GovernanceEvent,
  MemoryEntry,
  TriageBotInsight,
  ConnectorStatus,
  KPI,
  OrgHealth,
  AgentDefinition,
  OperatorAction,
  ContinuityEntry,
} from "./types";

// ─── Org Health ───────────────────────────────────────────────────────────────

export const orgHealth: OrgHealth = {
  score: 74,
  label: "Healthy",
  color: "green",
};

// ─── Morning Briefing ─────────────────────────────────────────────────────────

export const morningBriefing = `Three deals moved into negotiation overnight — Atlas Corp needs a decision on pricing by EOD. You have 2 HITL approvals pending from the Triage Bot. Your highest-impact action today is the Meridian client renewal call at 2pm.`;

// ─── KPIs ─────────────────────────────────────────────────────────────────────

export const kpis: KPI[] = [
  { label: "Pipeline Value", value: "$2.4M", delta: "+8%", trend: "up", color: "green" },
  { label: "Active Deals", value: "34", delta: "+3", trend: "up", color: "green" },
  { label: "Clients at Risk", value: "4", delta: "+2", trend: "down", color: "red" },
  { label: "Tasks Overdue", value: "11", delta: "-2", trend: "up", color: "amber" },
  { label: "HITL Pending", value: "2", delta: "0", trend: "flat", color: "amber" },
  { label: "AI Actions Today", value: "47", delta: "+12", trend: "up", color: "neutral" },
];

// ─── Day Signals ──────────────────────────────────────────────────────────────

export const daySignals: Signal[] = [
  {
    id: "s1",
    type: "approval",
    title: "2 HITL Approvals Pending",
    description:
      "Triage Bot drafted follow-up emails for Atlas Corp and Meridian Ltd. Awaiting your approval before send.",
    urgency: "critical",
    time: "Since 11pm last night",
    contextChips: { memories: 4, rulesApplied: 1, governanceEvents: 2 },
    module: "Ops Command",
    href: "/work/ops-command",
  },
  {
    id: "s2",
    type: "deal",
    title: "Atlas Corp — Pricing Decision Due Today",
    description:
      "Deal in negotiation stage. Last activity 3 days ago. Twin flagged stale pipeline risk.",
    urgency: "critical",
    time: "Due today EOD",
    contextChips: { memories: 7, rulesApplied: 2, governanceEvents: 1 },
    module: "Sales Hub",
    href: "/work/sales-hub",
  },
  {
    id: "s3",
    type: "client_risk",
    title: "Meridian Ltd — Renewal Risk",
    description:
      "NPS dropped to 6.2. Usage down 18% last month. Renewal in 22 days. Call scheduled for 2pm.",
    urgency: "high",
    time: "Renewal in 22 days",
    contextChips: { memories: 12, rulesApplied: 1, governanceEvents: 3 },
    module: "Clients",
    href: "/work/clients",
  },
  {
    id: "s4",
    type: "overdue",
    title: "11 Tasks Overdue",
    description:
      "6 assigned to you, 5 to teammates. 2 are blocking active deals. Twin has suggested reassignments.",
    urgency: "high",
    time: "Earliest overdue: 3 days ago",
    contextChips: { memories: 2, governanceEvents: 1 },
    module: "Tasks",
    href: "/work/tasks",
  },
  {
    id: "s5",
    type: "agent",
    title: "Triage Bot Active",
    description:
      "Currently processing 3 background tasks: CRM sync, proposal draft for Vertex Inc, and weekly metrics digest.",
    urgency: "low",
    time: "Running since 7:00am",
    contextChips: { governanceEvents: 6, knowledgeArticles: 2 },
    module: "Ops Command",
    href: "/work/ops-command",
  },
];

// ─── Today's Calendar ─────────────────────────────────────────────────────────

export const todaysCalendar = [
  { time: "9:00am", title: "Team standup", type: "internal" },
  { time: "10:30am", title: "Atlas Corp — Pricing Call", type: "client" },
  { time: "2:00pm", title: "Meridian Ltd — Renewal Review", type: "client" },
  { time: "4:00pm", title: "Pipeline review with Sales team", type: "internal" },
];

// ─── Priority Items ───────────────────────────────────────────────────────────

export const priorityItems: PriorityItem[] = [
  {
    id: "p1",
    title: "Approve Twin-drafted follow-up for Atlas Corp",
    whyNow: "Deal is stale 3 days. Pricing decision needed today or deal risk increases to high.",
    due: "Today, before 10:30am call",
    assignees: ["You"],
    urgency: "critical",
    module: "Ops Command",
    href: "/work/ops-command",
    contextChips: { memories: 4, rulesApplied: 1, governanceEvents: 2 },
    twinRecommendation:
      "Approve the email draft. Adjust tone to be more direct — their last 2 responses were short.",
    status: "pending",
  },
  {
    id: "p2",
    title: "Prepare for Meridian Ltd renewal call",
    whyNow:
      "NPS is declining and usage is down. Without preparation, renewal is at risk. Call is at 2pm.",
    due: "Today by 1:45pm",
    assignees: ["You"],
    urgency: "critical",
    module: "Clients",
    href: "/work/clients",
    contextChips: { memories: 12, rulesApplied: 1, governanceEvents: 3 },
    twinRecommendation:
      "Review the 3 open support tickets and the health trend. I have prepared a renewal brief in Documents.",
    status: "pending",
  },
  {
    id: "p3",
    title: "Unblock 2 tasks blocking the Vertex Inc deal",
    whyNow:
      "Deal is in proposal stage. 2 dependent tasks are 3 days overdue and holding up the proposal.",
    due: "Today",
    assignees: ["You", "James T."],
    urgency: "high",
    module: "Tasks",
    href: "/work/tasks",
    contextChips: { memories: 3, governanceEvents: 1 },
    twinRecommendation:
      "Delegate subtask #3 to James. I can auto-complete the document pull if you approve.",
    status: "in_progress",
  },
  {
    id: "p4",
    title: "Review Q2 pipeline forecast before team call",
    whyNow: "4pm pipeline review. Without updated forecast, the meeting has no grounding.",
    due: "Today by 3:45pm",
    assignees: ["You"],
    urgency: "high",
    module: "Analytics",
    href: "/work/analytics",
    contextChips: { memories: 5, knowledgeArticles: 3 },
    twinRecommendation:
      "I have pre-generated the forecast with 3 scenarios. Review the pessimistic scenario first.",
    status: "pending",
  },
  {
    id: "p5",
    title: "Respond to Northgate proposal feedback",
    whyNow: "Northgate responded yesterday. Response rate past 48h hurts deal progression score.",
    due: "Today",
    assignees: ["You"],
    urgency: "medium",
    module: "Sales Hub",
    href: "/work/sales-hub",
    contextChips: { memories: 8, rulesApplied: 1 },
    twinRecommendation:
      "Their main concern is implementation timeline. I have a draft that addresses this directly.",
    status: "pending",
  },
];

// ─── Governance Events ────────────────────────────────────────────────────────

export const governanceEvents: GovernanceEvent[] = [
  {
    id: "g1",
    timestamp: "Today, 7:14am",
    action: "Drafted follow-up email to Atlas Corp",
    agent: "twin",
    status: "flagged",
    ruleApplied: "Rule 4 — Outbound comms require human approval",
    entityType: "Deal",
    entityName: "Atlas Corp — Enterprise Plan",
    detail: "Email drafted based on last 3 interactions. Requires HITL approval before send.",
  },
  {
    id: "g2",
    timestamp: "Today, 7:18am",
    action: "Pulled Meridian health report and attached to renewal brief",
    agent: "triage_bot",
    status: "completed",
    ruleApplied: "Rule 12 — Automated reporting allowed without approval",
    entityType: "Client",
    entityName: "Meridian Ltd",
    detail: "Health report, NPS trend, and 3 support tickets compiled into renewal brief.",
  },
  {
    id: "g3",
    timestamp: "Yesterday, 11:42pm",
    action: "Attempted to send CRM update to Salesforce",
    agent: "orchestrator",
    status: "blocked",
    ruleApplied: "Rule 7 — External sync requires active business hours",
    entityType: "Connector",
    entityName: "Salesforce CRM",
    detail: "Sync attempted outside business hours. Queued for 9:00am retry.",
  },
  {
    id: "g4",
    timestamp: "Yesterday, 6:31pm",
    action: "Approved proposal draft for Vertex Inc",
    agent: "user",
    status: "approved",
    entityType: "Document",
    entityName: "Vertex Inc — Solution Proposal v2",
    detail: "User approved. Twin dispatched to finalize formatting and attach pricing table.",
  },
  {
    id: "g5",
    timestamp: "Yesterday, 4:15pm",
    action: "Pattern detected: Deals staling after demo stage",
    agent: "triage_bot",
    status: "completed",
    entityType: "Pipeline",
    entityName: "Q2 Pipeline",
    detail:
      "7 of 12 demo-stage deals have had no activity in 5+ days. Flagged for priority review.",
  },
];

// ─── Memory Entries ───────────────────────────────────────────────────────────

export const memoryEntries: MemoryEntry[] = [
  {
    id: "m1",
    type: "episodic",
    source: "twin",
    title: "Meridian Ltd — Last renewal negotiation (Nov 2023)",
    preview:
      "Previous renewal took 6 weeks. Key blocker was legal review of data processing addendum. Resolved by escalating to their CTO.",
    createdAt: "8 months ago",
    entity: "Meridian Ltd",
    tags: ["renewal", "client", "negotiation"],
  },
  {
    id: "m2",
    type: "conversational",
    source: "twin",
    title: "Session: Atlas Corp pricing discussion",
    preview:
      "Discussed 3-tier pricing options. User indicated 20% discount was maximum. Atlas responded positively to multi-year commit framing.",
    createdAt: "3 days ago",
    entity: "Atlas Corp",
    tags: ["pricing", "deal", "session"],
  },
  {
    id: "m3",
    type: "semantic",
    source: "team",
    title: "Team playbook: Client renewal process",
    preview:
      "Step 1: Pull health report 30 days before. Step 2: Schedule exec touchpoint. Step 3: Prepare commercial options. Step 4: Legal review if contract change.",
    createdAt: "2 months ago",
    tags: ["playbook", "renewal", "process"],
  },
  {
    id: "m4",
    type: "procedural",
    source: "personal",
    title: "My notes: Pipeline review template",
    preview:
      "Always open with pessimistic scenario first — sets realistic expectations. Then show upside case with clear actions needed.",
    createdAt: "1 month ago",
    tags: ["pipeline", "notes", "personal"],
  },
  {
    id: "m5",
    type: "episodic",
    source: "twin",
    title: "Vertex Inc — Proposal feedback pattern",
    preview:
      "Vertex consistently raises implementation risk as primary concern. Effective response: include case study from similar client + offer pilot period.",
    createdAt: "2 weeks ago",
    entity: "Vertex Inc",
    tags: ["proposal", "pattern", "response"],
  },
  {
    id: "m6",
    type: "conversational",
    source: "team",
    title: "Team discussion: Q2 forecast methodology",
    preview:
      "Agreed to use weighted pipeline value for forecast. James to own SMB segment. Enterprise deals weighted at 60% probability until legal sign-off.",
    createdAt: "5 days ago",
    tags: ["forecast", "Q2", "team"],
  },
];

// ─── Triage Bot Insights ──────────────────────────────────────────────────────

export const triageBotInsights: TriageBotInsight[] = [
  {
    id: "t1",
    type: "risk",
    title: "Deal stale rate at 58% — highest in 6 months",
    body: "7 of 12 deals in demo/negotiation have had zero activity in 5+ days. Pattern matches Q4 2023 when you lost 4 deals in a row. Recommend prioritising outreach before EOD.",
    confidence: 91,
    createdAt: "Today, 7:00am",
    linkedEntities: ["Atlas Corp", "Vertex Inc", "Q2 Pipeline"],
    action: "View stale deals",
  },
  {
    id: "t2",
    type: "opportunity",
    title: "Meridian Ltd likely to expand if renewal is secured",
    body: "Usage data shows 3 departments are using workarounds for features in your Growth plan. If renewal is positive, expansion to Growth is high probability. Prepare upsell brief.",
    confidence: 78,
    createdAt: "Today, 6:45am",
    linkedEntities: ["Meridian Ltd"],
    action: "View expansion signal",
  },
  {
    id: "t3",
    type: "pattern",
    title: "Your response time drops on Fridays — deals suffer",
    body: "Analysed 90 days of communication data. Average response time on Fridays is 11.4h vs 2.1h other days. 3 deals have stalled that were last active on a Friday.",
    confidence: 84,
    createdAt: "Yesterday, 5:00pm",
    linkedEntities: ["Pipeline"],
  },
  {
    id: "t4",
    type: "suggestion",
    title: "Delegate 3 low-priority tasks to free up focus",
    body: "You have 6 overdue tasks. 3 are below your seniority threshold and could be delegated to Sarah or James. I can draft the handoff messages if approved.",
    confidence: 72,
    createdAt: "Today, 7:05am",
    linkedEntities: ["Tasks"],
    action: "Review delegation",
  },
];

// ─── Connectors ───────────────────────────────────────────────────────────────

export const connectors: ConnectorStatus[] = [
  {
    id: "c1",
    name: "Salesforce CRM",
    category: "CRM",
    status: "error",
    lastSync: "Blocked — outside hours",
    recordsLoaded: 0,
  },
  {
    id: "c2",
    name: "HubSpot",
    category: "CRM",
    status: "live",
    lastSync: "12 min ago",
    recordsLoaded: 1240,
  },
  {
    id: "c3",
    name: "Stripe",
    category: "Billing",
    status: "live",
    lastSync: "4 min ago",
    recordsLoaded: 893,
  },
  {
    id: "c4",
    name: "Slack",
    category: "Communication",
    status: "live",
    lastSync: "2 min ago",
    recordsLoaded: 5432,
  },
  {
    id: "c5",
    name: "Google Workspace",
    category: "Productivity",
    status: "syncing",
    lastSync: "Syncing now...",
    recordsLoaded: 0,
  },
  {
    id: "c6",
    name: "Notion",
    category: "Knowledge",
    status: "live",
    lastSync: "8 min ago",
    recordsLoaded: 312,
  },
  {
    id: "c7",
    name: "Jira",
    category: "Projects",
    status: "live",
    lastSync: "15 min ago",
    recordsLoaded: 789,
  },
  {
    id: "c8",
    name: "Intercom",
    category: "Support",
    status: "live",
    lastSync: "6 min ago",
    recordsLoaded: 2341,
  },
  {
    id: "c9",
    name: "Mixpanel",
    category: "Analytics",
    status: "paused",
    lastSync: "Paused by user",
    recordsLoaded: 0,
  },
  {
    id: "c10",
    name: "GitHub",
    category: "Engineering",
    status: "live",
    lastSync: "1 min ago",
    recordsLoaded: 4102,
  },
];

// ─── 4 AI Agents ─────────────────────────────────────────────────────────────

export const agentDefinitions: AgentDefinition[] = [
  {
    id: "triage_bot",
    name: "Triage Bot",
    role: "Ambient Intelligence & Memory Governance",
    tagline: "The immune system. Processes everything so the Twin doesn't have to.",
    status: "active",
    lastAction: "Scored and classified 3 new conversation transcripts",
    lastActionTime: "2 min ago",
    currentTask: "Processing CRM sync events and scoring memory quality",
    outputSurface: "triage_chat",
    metrics: [
      { label: "Items processed today", value: "47" },
      { label: "Auto-approved", value: "41" },
      { label: "Escalated to HITL", value: "2" },
      { label: "Confidence avg", value: "84%" },
    ],
  },
  {
    id: "twin",
    name: "Twin",
    role: "Reasoning, Planning & Playbook Generation",
    tagline: "The operator's second brain. Thinks ahead. Never loses context.",
    status: "waiting_hitl",
    lastAction: "Drafted follow-up email for Atlas Corp — awaiting approval",
    lastActionTime: "7:14am",
    currentTask: "Waiting for HITL approval on 2 items before proceeding",
    outputSurface: "twin_workbench",
    metrics: [
      { label: "Active threads", value: "5" },
      { label: "Playbooks staged", value: "1" },
      { label: "Context tokens used", value: "4,847" },
      { label: "Mode", value: "Reasoner" },
    ],
  },
  {
    id: "operator",
    name: "Operator",
    role: "Execution Bridge & Tool Coordination",
    tagline: "The hands. Translates approved intent into real tool actions.",
    status: "idle",
    lastAction: "Executed Vertex Inc proposal formatting after user approval",
    lastActionTime: "Yesterday 6:31pm",
    currentTask: "No pending executions — waiting for Twin playbook approvals",
    outputSurface: "ops_command",
    metrics: [
      { label: "Actions today", value: "6" },
      { label: "Pending approval", value: "2" },
      { label: "Failed / blocked", value: "1" },
      { label: "Tools wired", value: "20" },
    ],
  },
  {
    id: "continuity_maintainer",
    name: "Continuity Maintainer",
    role: "Temporal Coherence & Session Persistence",
    tagline: "Makes sure tomorrow's Twin knows everything today's Twin learned.",
    status: "active",
    lastAction: "Wrote session summary for Atlas Corp pricing thread to conversational memory",
    lastActionTime: "10 min ago",
    currentTask: "Monitoring for context drift across 5 active threads",
    outputSurface: "memory_view",
    metrics: [
      { label: "Sessions persisted", value: "12" },
      { label: "Promoted to org memory", value: "3" },
      { label: "Drift flags", value: "0" },
      { label: "Stale threads archived", value: "2" },
    ],
  },
];

// ─── Operator Actions ─────────────────────────────────────────────────────────

export const operatorActions: OperatorAction[] = [
  {
    id: "oa1",
    title: "Send follow-up email to Atlas Corp",
    tool: "Gmail via Nango",
    status: "pending_approval",
    playbookRef: "Pipeline Recovery v1",
    entity: "Atlas Corp",
    initiatedBy: "twin",
    timestamp: "Today 7:14am",
    detail: "Twin drafted email based on last 3 interactions. Waiting HITL approval before send.",
  },
  {
    id: "oa2",
    title: "Delegate task #tk4 to James T. in Jira",
    tool: "Jira via Nango",
    status: "pending_approval",
    playbookRef: "Pipeline Recovery v1",
    entity: "Tasks",
    initiatedBy: "twin",
    timestamp: "Today 7:22am",
    detail:
      "Twin identified task is below seniority threshold. Jira update queued pending approval.",
  },
  {
    id: "oa3",
    title: "Sync Meridian health report to HubSpot",
    tool: "HubSpot via Nango",
    status: "completed",
    entity: "Meridian Ltd",
    initiatedBy: "twin",
    timestamp: "Today 7:18am",
    detail: "Renewal brief and NPS data synced to HubSpot client record.",
  },
  {
    id: "oa4",
    title: "Push Salesforce CRM update",
    tool: "Salesforce via Nango",
    status: "blocked",
    entity: "Pipeline",
    initiatedBy: "twin",
    timestamp: "Yesterday 11:42pm",
    detail: "Blocked by Rule 7 — external sync restricted to business hours. Queued for 9am retry.",
  },
  {
    id: "oa5",
    title: "Finalize and attach pricing table to Vertex Inc proposal",
    tool: "Google Docs via Nango",
    status: "completed",
    playbookRef: "Vertex Proposal Finalization",
    entity: "Vertex Inc",
    initiatedBy: "user",
    timestamp: "Yesterday 6:31pm",
    detail: "User approved playbook. Operator formatted document and attached pricing table.",
  },
];

// ─── Continuity Entries ───────────────────────────────────────────────────────

export const continuityEntries: ContinuityEntry[] = [
  {
    id: "ce1",
    type: "session_summary",
    title: "Session: Atlas Corp pricing strategy",
    body: "User deliberated on 3-tier pricing. Decided 20% max discount. Multi-year framing preferred. Twin to draft follow-up email for HITL approval.",
    timestamp: "3 days ago",
    memoryLayer: "conversational",
    promoted: false,
  },
  {
    id: "ce2",
    type: "decision",
    title: "Decision: Q2 forecast methodology agreed",
    body: "Weighted pipeline value. James owns SMB. Enterprise at 60% until legal sign-off. Pessimistic scenario opens team review.",
    timestamp: "5 days ago",
    memoryLayer: "org",
    promoted: true,
  },
  {
    id: "ce3",
    type: "context_drift",
    title: "Drift flag: Meridian discount vs. Rule 18",
    body: "Current renewal draft includes 22% discount. Rule 18 requires manager review above 20%. Flagged to HITL queue.",
    timestamp: "Today 6:52am",
    memoryLayer: "conversational",
    promoted: false,
  },
  {
    id: "ce4",
    type: "promotion",
    title: "Promoted: Client renewal playbook updated",
    body: "Team playbook updated with new step: flag data processing addendum risk early. Sourced from Meridian Nov 2023 renewal episode.",
    timestamp: "2 days ago",
    memoryLayer: "org",
    promoted: true,
  },
];

// ─── Work Modules ─────────────────────────────────────────────────────────────

export const workModules = [
  {
    id: "dashboard",
    label: "Dashboard",
    href: "/work/dashboard",
    icon: "LayoutDashboard",
    description: "Live KPIs, health score, activity feed",
  },
  {
    id: "strategic-hub",
    label: "Strategic Hub",
    href: "/work/strategic-hub",
    icon: "Target",
    description: "Goals, OKRs, strategy, ROI map",
  },
  {
    id: "metrics",
    label: "Metrics",
    href: "/work/metrics",
    icon: "TrendingUp",
    description: "Charts, thresholds, trend views",
  },
  {
    id: "analytics",
    label: "Analytics",
    href: "/work/analytics",
    icon: "BarChart2",
    description: "Reports, segments, forecasts",
  },
  {
    id: "crm",
    label: "CRM",
    href: "/work/crm",
    icon: "Users",
    description: "Contacts, pipeline, interaction log",
  },
  {
    id: "sales-hub",
    label: "Sales Hub",
    href: "/work/sales-hub",
    icon: "Briefcase",
    description: "Deal board, quotes, proposals",
  },
  {
    id: "clients",
    label: "Clients",
    href: "/work/clients",
    icon: "Building2",
    description: "Profiles, health scores, NPS",
  },
  {
    id: "accounts",
    label: "Accounts",
    href: "/work/accounts",
    icon: "CreditCard",
    description: "Billing, subscriptions, revenue",
  },
  {
    id: "tasks",
    label: "Tasks",
    href: "/work/tasks",
    icon: "CheckSquare",
    description: "Kanban, assignees, priorities",
  },
  {
    id: "documents",
    label: "Documents",
    href: "/work/documents",
    icon: "FileText",
    description: "Files, versions, templates",
  },
  {
    id: "workflows",
    label: "Workflows",
    href: "/work/workflows",
    icon: "GitBranch",
    description: "Flows, triggers, actions",
  },
  {
    id: "calendar",
    label: "Calendar",
    href: "/work/calendar",
    icon: "Calendar",
    description: "Scheduling, events, reminders",
  },
  {
    id: "integration-hub",
    label: "Integration Hub",
    href: "/work/integration-hub",
    icon: "Plug",
    description: "20 connectors, sync status, logs",
  },
  {
    id: "ops-command",
    label: "Ops Command",
    href: "/work/ops-command",
    icon: "Shield",
    description: "HITL queue, error log, agent oversight",
  },
];

// ─── CRM Mock Data ────────────────────────────────────────────────────────────

export const crmContacts = [
  {
    id: "cr1",
    name: "Sarah Chen",
    company: "Atlas Corp",
    role: "VP of Engineering",
    stage: "Negotiation",
    value: "$120,000",
    lastActivity: "3 days ago",
    health: "amber",
  },
  {
    id: "cr2",
    name: "Michael Torres",
    company: "Meridian Ltd",
    role: "CTO",
    stage: "At Risk",
    value: "$84,000",
    lastActivity: "1 week ago",
    health: "red",
  },
  {
    id: "cr3",
    name: "Priya Mehta",
    company: "Vertex Inc",
    role: "Head of Product",
    stage: "Proposal",
    value: "$67,500",
    lastActivity: "Yesterday",
    health: "green",
  },
  {
    id: "cr4",
    name: "David Okonkwo",
    company: "Northgate",
    role: "CEO",
    stage: "Proposal",
    value: "$43,000",
    lastActivity: "2 days ago",
    health: "amber",
  },
  {
    id: "cr5",
    name: "Lena Brandt",
    company: "Solaris Group",
    role: "COO",
    stage: "Demo",
    value: "$210,000",
    lastActivity: "Today",
    health: "green",
  },
];

export const dealBoard = {
  Prospecting: [
    { id: "d5", company: "Solaris Group", value: "$210,000", contact: "Lena Brandt", days: 2 },
  ],
  Demo: [{ id: "d4", company: "Cascade AI", value: "$55,000", contact: "Tom Yates", days: 8 }],
  Proposal: [
    { id: "d3", company: "Vertex Inc", value: "$67,500", contact: "Priya Mehta", days: 5 },
    { id: "d6", company: "Northgate", value: "$43,000", contact: "David Okonkwo", days: 11 },
  ],
  Negotiation: [
    {
      id: "d1",
      company: "Atlas Corp",
      value: "$120,000",
      contact: "Sarah Chen",
      days: 3,
      flagged: true,
    },
  ],
  "Closed Won": [
    { id: "d7", company: "BrightPath", value: "$32,000", contact: "Amy Liu", days: 0 },
  ],
};

// ─── Tasks Mock Data ──────────────────────────────────────────────────────────

export const tasks = [
  {
    id: "tk1",
    title: "Review Meridian renewal brief",
    assignee: "You",
    due: "Today 1:45pm",
    priority: "critical",
    status: "todo",
    project: "Meridian Renewal",
  },
  {
    id: "tk2",
    title: "Approve Atlas Corp follow-up email",
    assignee: "You",
    due: "Today 10am",
    priority: "critical",
    status: "todo",
    project: "Atlas Deal",
  },
  {
    id: "tk3",
    title: "Unblock Vertex proposal — section 3",
    assignee: "James T.",
    due: "Today",
    priority: "high",
    status: "in_progress",
    project: "Vertex Proposal",
  },
  {
    id: "tk4",
    title: "Update Q2 pipeline forecast",
    assignee: "You",
    due: "Today 3:45pm",
    priority: "high",
    status: "todo",
    project: "Pipeline",
  },
  {
    id: "tk5",
    title: "Send Northgate proposal response",
    assignee: "You",
    due: "Today",
    priority: "medium",
    status: "todo",
    project: "Northgate Deal",
  },
  {
    id: "tk6",
    title: "Sync CRM contacts with Salesforce",
    assignee: "Twin",
    due: "9:00am",
    priority: "medium",
    status: "blocked",
    project: "Operations",
  },
  {
    id: "tk7",
    title: "Draft BrightPath case study",
    assignee: "Sarah K.",
    due: "Tomorrow",
    priority: "low",
    status: "in_progress",
    project: "Marketing",
  },
  {
    id: "tk8",
    title: "Onboarding check-in — Solaris Group",
    assignee: "You",
    due: "3 days ago",
    priority: "high",
    status: "overdue",
    project: "Client Success",
  },
];
