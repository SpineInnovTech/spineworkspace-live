/**
 * S026 Platform Home — illustrative layout samples.
 * Values are design fixtures only, not live platform telemetry.
 */

export type HealthTone = "healthy" | "degraded" | "syncing";

export const PLATFORM_HOME_IDS = { screen: "S026", page: "PL01" } as const;

export const activationSteps = [
  { id: "connect", label: "Connect", state: "done" as const },
  { id: "discover", label: "Discover", state: "active" as const },
  { id: "ai-hosts", label: "AI hosts", state: "pending" as const },
  { id: "mcp-pool", label: "MCP pool", state: "pending" as const },
  { id: "approvals", label: "Approvals", state: "pending" as const },
  { id: "verify", label: "Verify", state: "pending" as const },
];

export const activationProgress = { completed: 9, total: 13, percent: 69 };

export const summaryMetrics = [
  { id: "systems", label: "Connected systems", value: "48", delta: "+4 this week", tone: "neutral" as const },
  { id: "mcp", label: "Tenant MCP servers", value: "23 / 30", delta: "quota", tone: "info" as const, hint: "MCP pool capacity" },
  { id: "agents", label: "Active agents", value: "31", delta: "+12%", tone: "success" as const },
  { id: "approvals", label: "Pending approvals", value: "12", delta: "3 high-risk", tone: "warning" as const },
  { id: "verified", label: "Verified execution", value: "98.6%", delta: "+0.4 pts", tone: "success" as const },
];

export const governedFlow = [
  { step: "01", title: "Sources", detail: "48 systems" },
  { step: "02", title: "Fabric", detail: "1.2M entities" },
  { step: "03", title: "Models", detail: "7 models" },
  { step: "04", title: "Agents", detail: "4,812 runs" },
  { step: "05", title: "Approval", detail: "642 reviewed" },
  { step: "06", title: "Verified", detail: "4,745 actions" },
];

export const flowLatencyNote = "Context assembly 1.1s average across last 24h (fixture)";

/** Seven-day stacked bar heights (0–100) for policy vs human approval. */
export const executionBars = [
  { day: "Mon", policy: 72, human: 18 },
  { day: "Tue", policy: 64, human: 22 },
  { day: "Wed", policy: 80, human: 14 },
  { day: "Thu", policy: 58, human: 28 },
  { day: "Fri", policy: 70, human: 20 },
  { day: "Sat", policy: 40, human: 12 },
  { day: "Sun", policy: 36, human: 10 },
];

export const connectedSystems = [
  { name: "Salesforce", mcp: "crm-salesforce-mcp", tools: 24, sync: "2m ago", health: "healthy" as HealthTone },
  { name: "SAP S/4HANA", mcp: "erp-sap-adapter", tools: 18, sync: "14m ago", health: "healthy" as HealthTone },
  { name: "Jira Cloud", mcp: "itsm-jira-mcp", tools: 12, sync: "Syncing…", health: "syncing" as HealthTone },
  { name: "NetSuite", mcp: "finance-netsuite", tools: 9, sync: "1h ago", health: "degraded" as HealthTone },
  { name: "SharePoint", mcp: "content-sharepoint", tools: 6, sync: "6m ago", health: "healthy" as HealthTone },
];

export const twinActivity = {
  stats: [
    { label: "Role twins", value: "14" },
    { label: "Knowledge items", value: "2,841" },
    { label: "Continuity handovers", value: "6" },
  ],
  events: [
    "Knowledge ingested “Vendor onboarding checklist” from SharePoint",
    "Twin proposed CRM field update for Acme renewal (awaiting approval)",
    "Continuity bridge saved after governed execution on ticket #8842",
  ],
};

export const approvalQueue = [
  {
    id: "a1",
    risk: "high" as const,
    title: "Issue vendor credit of ₹4,20,000",
    actions: ["Approve", "Review context", "Deny"],
  },
  {
    id: "a2",
    risk: "medium" as const,
    title: "Publish SAP cost-center mapping to production fabric",
    actions: ["Approve", "Review context", "Deny"],
  },
];

export const platformHealth = [
  { name: "One Auth — Identity", uptime: "99.99%", latency: "42ms" },
  { name: "Gateway — API", uptime: "99.95%", latency: "88ms" },
  { name: "Spine Fabric — writes", uptime: "99.90%", latency: "210ms" },
  { name: "Model router", uptime: "99.82%", latency: "1.2s", budget: "68%" },
];

export const governanceAlerts = [
  { id: "g1", title: "PII detected in agent trace batch #7712", tone: "warning" as const },
  { id: "g2", title: "Credential rotation due for Salesforce binding", tone: "warning" as const },
  { id: "g3", title: "4 actions rejected by policy in the last hour", tone: "destructive" as const },
];

export const quickStart = [
  { href: "/capabilities/mcp-marketplace", label: "Browse Connector Marketplace" },
  { href: "/agents", label: "Create a governed agent" },
  { href: "/governance", label: "Define an approval policy" },
  { href: "/readiness", label: "Review activation checklist" },
];