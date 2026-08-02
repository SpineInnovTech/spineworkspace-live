/* ----------------------------------------------------------------------------
 * Platform Control Board — multi-tenant SaaS super-admin projection
 *
 * This is the product-wide admin surface (not a single tenant). It models the
 * entire IntegrateWise fleet: every tenant workspace, the agent/worker fleet,
 * the platform Brain, and the Capability Manager. Mock projection data that
 * mirrors the shape of the live control-plane APIs.
 * ------------------------------------------------------------------------- */

export type Health = "healthy" | "degraded" | "down"
export type Trend = "up" | "down" | "flat"

/* ---- Platform-wide KPIs -------------------------------------------------- */

export interface PlatformMetric {
  id: string
  label: string
  value: string
  sub: string
  trend: Trend
  delta: string
}

export const platformMetrics: PlatformMetric[] = [
  { id: "tenants", label: "Active tenants", value: "148", sub: "of 156 provisioned", trend: "up", delta: "+6 this week" },
  { id: "mrr", label: "Platform MRR", value: "$294.8k", sub: "across all plans", trend: "up", delta: "+4.2%" },
  { id: "agents", label: "Agents deployed", value: "612", sub: "48 workers running", trend: "up", delta: "+18" },
  { id: "spine", label: "Spine throughput", value: "27.4k/min", sub: "events across fleet", trend: "up", delta: "+9.1%" },
  { id: "approvals", label: "Pending approvals", value: "37", sub: "awaiting human gate", trend: "down", delta: "-12" },
  { id: "uptime", label: "Control-plane uptime", value: "99.98%", sub: "trailing 30 days", trend: "flat", delta: "0.00%" },
]

/* ---- Fleet health regions ------------------------------------------------ */

export interface RegionHealth {
  region: string
  tenants: number
  status: Health
  latencyMs: number
  load: number // 0..100
}

export const regionHealth: RegionHealth[] = [
  { region: "us-east-1", tenants: 71, status: "healthy", latencyMs: 42, load: 63 },
  { region: "us-west-2", tenants: 34, status: "healthy", latencyMs: 51, load: 48 },
  { region: "eu-west-1", tenants: 29, status: "degraded", latencyMs: 118, load: 81 },
  { region: "ap-south-1", tenants: 14, status: "healthy", latencyMs: 74, load: 39 },
]

/* ---- Tenants ------------------------------------------------------------- */

export type Plan = "Free" | "Team" | "Business" | "Enterprise"
export type TenantStatus = "active" | "trialing" | "past_due" | "suspended"
export type ActivationState = "ready" | "in_progress" | "blocked" | "not_started"

export interface Tenant {
  id: string
  name: string
  slug: string
  plan: Plan
  status: TenantStatus
  activation: ActivationState
  spineHealth: Health
  region: string
  seats: number
  agents: number
  mrr: number
  usagePct: number // share of plan quota used
  createdAt: string
  lastActive: string
}

export const tenants: Tenant[] = [
  { id: "iw-customer-zero", name: "Customer Zero", slug: "customer-zero", plan: "Enterprise", status: "active", activation: "ready", spineHealth: "healthy", region: "us-east-1", seats: 42, agents: 24, mrr: 4800, usagePct: 68, createdAt: "2025-11-02", lastActive: "2m ago" },
  { id: "acme", name: "Acme Corp", slug: "acme", plan: "Business", status: "active", activation: "ready", spineHealth: "healthy", region: "us-east-1", seats: 28, agents: 14, mrr: 1900, usagePct: 54, createdAt: "2026-01-14", lastActive: "8m ago" },
  { id: "northwind", name: "Northwind Traders", slug: "northwind", plan: "Business", status: "active", activation: "in_progress", spineHealth: "degraded", region: "eu-west-1", seats: 19, agents: 9, mrr: 1600, usagePct: 88, createdAt: "2026-02-03", lastActive: "21m ago" },
  { id: "globex", name: "Globex", slug: "globex", plan: "Team", status: "trialing", activation: "in_progress", spineHealth: "healthy", region: "us-west-2", seats: 8, agents: 3, mrr: 0, usagePct: 22, createdAt: "2026-07-19", lastActive: "1h ago" },
  { id: "initech", name: "Initech", slug: "initech", plan: "Team", status: "past_due", activation: "ready", spineHealth: "healthy", region: "us-east-1", seats: 12, agents: 6, mrr: 780, usagePct: 41, createdAt: "2026-03-28", lastActive: "3h ago" },
  { id: "umbrella", name: "Umbrella Inc", slug: "umbrella", plan: "Enterprise", status: "active", activation: "ready", spineHealth: "healthy", region: "ap-south-1", seats: 66, agents: 38, mrr: 6200, usagePct: 73, createdAt: "2025-12-11", lastActive: "5m ago" },
  { id: "hooli", name: "Hooli", slug: "hooli", plan: "Business", status: "active", activation: "blocked", spineHealth: "down", region: "eu-west-1", seats: 24, agents: 0, mrr: 2100, usagePct: 12, createdAt: "2026-04-06", lastActive: "2d ago" },
  { id: "soylent", name: "Soylent Co", slug: "soylent", plan: "Team", status: "trialing", activation: "not_started", spineHealth: "healthy", region: "us-west-2", seats: 5, agents: 0, mrr: 0, usagePct: 4, createdAt: "2026-07-28", lastActive: "6h ago" },
  { id: "stark", name: "Stark Industries", slug: "stark", plan: "Enterprise", status: "active", activation: "ready", spineHealth: "healthy", region: "us-west-2", seats: 88, agents: 52, mrr: 7400, usagePct: 79, createdAt: "2025-10-22", lastActive: "1m ago" },
  { id: "wayne", name: "Wayne Enterprises", slug: "wayne", plan: "Enterprise", status: "suspended", activation: "ready", spineHealth: "down", region: "us-east-1", seats: 54, agents: 0, mrr: 0, usagePct: 0, createdAt: "2026-01-30", lastActive: "9d ago" },
]

/* ---- Agent & worker fleet ------------------------------------------------ */

export type AgentKind = "Triage" | "Twin" | "Co-worker"
export type AgentStatus = "running" | "paused" | "deploying" | "error" | "stopped"

export interface Agent {
  id: string
  name: string
  kind: AgentKind
  tenant: string
  status: AgentStatus
  autonomy: "propose" | "execute" | "observe"
  tasksToday: number
  successRate: number // 0..100
  queueDepth: number
  worker: string
  version: string
}

export const agents: Agent[] = [
  { id: "agt-1", name: "Renewal Twin", kind: "Twin", tenant: "Customer Zero", status: "running", autonomy: "propose", tasksToday: 412, successRate: 96, queueDepth: 3, worker: "wk-us-east-01", version: "v2.4.1" },
  { id: "agt-2", name: "Intake Triage", kind: "Triage", tenant: "Customer Zero", status: "running", autonomy: "observe", tasksToday: 1284, successRate: 99, queueDepth: 11, worker: "wk-us-east-01", version: "v2.4.1" },
  { id: "agt-3", name: "Support Co-worker", kind: "Co-worker", tenant: "Acme Corp", status: "running", autonomy: "execute", tasksToday: 208, successRate: 92, queueDepth: 1, worker: "wk-us-east-02", version: "v2.3.9" },
  { id: "agt-4", name: "Deal Twin", kind: "Twin", tenant: "Stark Industries", status: "running", autonomy: "propose", tasksToday: 356, successRate: 94, queueDepth: 5, worker: "wk-us-west-01", version: "v2.4.1" },
  { id: "agt-5", name: "Billing Triage", kind: "Triage", tenant: "Umbrella Inc", status: "paused", autonomy: "observe", tasksToday: 0, successRate: 98, queueDepth: 0, worker: "wk-ap-south-01", version: "v2.4.0" },
  { id: "agt-6", name: "Onboarding Co-worker", kind: "Co-worker", tenant: "Globex", status: "deploying", autonomy: "propose", tasksToday: 0, successRate: 0, queueDepth: 0, worker: "wk-us-west-02", version: "v2.4.1" },
  { id: "agt-7", name: "Incident Twin", kind: "Twin", tenant: "Northwind Traders", status: "error", autonomy: "propose", tasksToday: 47, successRate: 61, queueDepth: 24, worker: "wk-eu-west-01", version: "v2.3.9" },
  { id: "agt-8", name: "Contract Triage", kind: "Triage", tenant: "Initech", status: "running", autonomy: "observe", tasksToday: 512, successRate: 97, queueDepth: 7, worker: "wk-us-east-02", version: "v2.4.1" },
]

export interface Worker {
  id: string
  region: string
  status: Health
  agents: number
  cpu: number // 0..100
  mem: number // 0..100
  version: string
}

export const workers: Worker[] = [
  { id: "wk-us-east-01", region: "us-east-1", status: "healthy", agents: 18, cpu: 62, mem: 58, version: "v2.4.1" },
  { id: "wk-us-east-02", region: "us-east-1", status: "healthy", agents: 14, cpu: 47, mem: 51, version: "v2.4.1" },
  { id: "wk-us-west-01", region: "us-west-2", status: "healthy", agents: 9, cpu: 39, mem: 44, version: "v2.4.1" },
  { id: "wk-us-west-02", region: "us-west-2", status: "healthy", agents: 4, cpu: 28, mem: 33, version: "v2.4.1" },
  { id: "wk-eu-west-01", region: "eu-west-1", status: "degraded", agents: 3, cpu: 91, mem: 87, version: "v2.3.9" },
  { id: "wk-ap-south-01", region: "ap-south-1", status: "healthy", agents: 2, cpu: 22, mem: 30, version: "v2.4.0" },
]

/* ---- Brain --------------------------------------------------------------- */

export interface BrainMetric {
  id: string
  label: string
  value: string
  sub: string
}

export const brainMetrics: BrainMetric[] = [
  { id: "vectors", label: "Indexed vectors", value: "18.4M", sub: "across 156 tenants" },
  { id: "collections", label: "Memory collections", value: "1,204", sub: "namespaced per tenant" },
  { id: "recall", label: "Avg recall latency", value: "88ms", sub: "p95 · 214ms" },
  { id: "hitrate", label: "Context hit rate", value: "91.6%", sub: "retrieval relevance" },
]

export interface BrainModel {
  id: string
  name: string
  role: string
  routedPct: number
  status: Health
}

export const brainModels: BrainModel[] = [
  { id: "m1", name: "gpt-4o", role: "Reasoning · proposals", routedPct: 46, status: "healthy" },
  { id: "m2", name: "claude-sonnet", role: "Long-context orient", routedPct: 28, status: "healthy" },
  { id: "m3", name: "text-embedding-3-large", role: "Embeddings", routedPct: 18, status: "healthy" },
  { id: "m4", name: "llama-3.1-70b", role: "Triage · classification", routedPct: 8, status: "degraded" },
]

export interface IndexingJob {
  id: string
  tenant: string
  source: string
  progress: number // 0..100
  status: "indexing" | "queued" | "complete" | "failed"
}

export const indexingJobs: IndexingJob[] = [
  { id: "job-1", tenant: "Stark Industries", source: "Google Drive · Legal", progress: 74, status: "indexing" },
  { id: "job-2", tenant: "Umbrella Inc", source: "Confluence · Ops", progress: 100, status: "complete" },
  { id: "job-3", tenant: "Acme Corp", source: "Salesforce · Accounts", progress: 31, status: "indexing" },
  { id: "job-4", tenant: "Globex", source: "Notion · Handbook", progress: 0, status: "queued" },
  { id: "job-5", tenant: "Northwind Traders", source: "Zendesk · Tickets", progress: 12, status: "failed" },
]

/* ---- Capability Manager -------------------------------------------------- */

export type CapabilityRisk = "low" | "medium" | "high"
export type ApprovalMode = "none" | "policy" | "human"

export interface Capability {
  id: string
  key: string
  category: string
  risk: CapabilityRisk
  approval: ApprovalMode
  enabledTenants: number
  totalTenants: number
  callsToday: number
  status: "enabled" | "restricted" | "disabled"
}

export const capabilities: Capability[] = [
  { id: "cap-1", key: "summarize.account", category: "Read", risk: "low", approval: "none", enabledTenants: 148, totalTenants: 148, callsToday: 8421, status: "enabled" },
  { id: "cap-2", key: "draft.renewal.email", category: "Compose", risk: "medium", approval: "human", enabledTenants: 96, totalTenants: 148, callsToday: 1203, status: "enabled" },
  { id: "cap-3", key: "update.opportunity.stage", category: "Write", risk: "medium", approval: "policy", enabledTenants: 71, totalTenants: 148, callsToday: 640, status: "enabled" },
  { id: "cap-4", key: "create.jira.issues", category: "Write", risk: "low", approval: "policy", enabledTenants: 54, totalTenants: 148, callsToday: 388, status: "enabled" },
  { id: "cap-5", key: "notify.oncall", category: "Act", risk: "high", approval: "human", enabledTenants: 22, totalTenants: 148, callsToday: 41, status: "restricted" },
  { id: "cap-6", key: "issue.refund", category: "Act", risk: "high", approval: "human", enabledTenants: 6, totalTenants: 148, callsToday: 9, status: "restricted" },
  { id: "cap-7", key: "delete.records", category: "Destructive", risk: "high", approval: "human", enabledTenants: 0, totalTenants: 148, callsToday: 0, status: "disabled" },
]

/* ---- helpers ------------------------------------------------------------- */

export const adminNav = [
  { id: "overview", label: "Overview", route: "/admin" },
  { id: "tenants", label: "Tenants", route: "/admin/tenants" },
  { id: "agents", label: "Agents & Workers", route: "/admin/agents" },
  { id: "brain", label: "Brain", route: "/admin/brain" },
  { id: "capabilities", label: "Capabilities", route: "/admin/capabilities" },
] as const

export function healthColor(h: Health): string {
  if (h === "healthy") return "var(--success)"
  if (h === "degraded") return "var(--primary)"
  return "var(--destructive)"
}
