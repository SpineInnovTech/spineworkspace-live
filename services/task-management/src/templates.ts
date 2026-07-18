/**
 * Task Management MCP — Built-in task templates.
 *
 * Ship-ready templates for Customer Zero. Each template defines a
 * default task configuration that can be instantiated via
 * tasks.createFromTemplate.
 *
 * The Scheduler DO resolves capabilities through the MCP Pool,
 * so these templates reference capability names, not workers.
 */

import type { TaskTemplate } from "./types";

// ─── V0 Template Catalog ─────────────────────────────────────────────────────

export const V0_TEMPLATES: TaskTemplate[] = [
  // ── Automation ──────────────────────────────────────────────────────────

  {
    id: "invoice-reconciliation",
    name: "Invoice Reconciliation",
    category: "automation",
    description: "Auto-match invoices to payment records and flag discrepancies",
    icon: "🧾",
    triggerType: "cron",
    schedule: "0 6 * * 1",
    capability: "billing.invoice.reconcile",
    input: { lookbackDays: 7, autoMatch: true, alertOnDiscrepancy: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
    timeoutSeconds: 300,
    tags: ["automation", "billing", "invoice", "reconciliation"],
    enabled: true,
  },

  {
    id: "sla-compliance-check",
    name: "SLA Compliance Check",
    category: "automation",
    description: "Audit SLA adherence across active tickets and generate breach reports",
    icon: "📋",
    triggerType: "cron",
    schedule: "0 7 * * *",
    capability: "sla.compliance.audit",
    input: { windowHours: 24, severityThreshold: "warning", generateReport: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 180,
    tags: ["automation", "sla", "compliance"],
    enabled: true,
  },

  // ── Watch ───────────────────────────────────────────────────────────────

  {
    id: "watch-github-releases",
    name: "Watch GitHub Releases",
    category: "watch",
    description: "Monitor selected repositories for new releases and trigger downstream workflows",
    icon: "🐙",
    triggerType: "event",
    schedule: null,
    eventPattern: "github.release.published",
    capability: "github.release.process",
    input: { repositories: ["integratewise-live"], autoCreatePR: false },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 3, backoff: "exponential", initialDelayMs: 5000 },
    timeoutSeconds: 120,
    tags: ["watch", "github", "releases"],
    enabled: true,
  },

  {
    id: "watch-hubspot-changes",
    name: "Watch HubSpot Property Changes",
    category: "watch",
    description: "Alert when critical object properties are modified in HubSpot",
    icon: "🔔",
    triggerType: "event",
    schedule: null,
    eventPattern: "hubspot.property.updated",
    capability: "hubspot.change.alert",
    input: { objectTypes: ["companies", "deals"], properties: ["lifecyclestage", "amount"] },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 60,
    tags: ["watch", "hubspot", "schema"],
    enabled: true,
  },

  // ── Memory ─────────────────────────────────────────────────────────────

  {
    id: "memory-compaction",
    name: "Memory Compaction",
    category: "memory",
    description:
      "Compress low-signal memory events to reduce storage while preserving high-value context",
    icon: "🗜️",
    triggerType: "cron",
    schedule: "0 3 * * *",
    capability: "memory.compact",
    input: { keepRecent: 14, minConfidence: 0.6, buryStale: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
    timeoutSeconds: 600,
    tags: ["memory", "compaction", "storage"],
    enabled: true,
  },

  {
    id: "memory-entity-merge",
    name: "Memory Entity Merge",
    category: "memory",
    description: "Detect and merge duplicate entities across the Adaptive Spine",
    icon: "🔗",
    triggerType: "cron",
    schedule: "0 4 * * *",
    capability: "memory.merge",
    input: { minSimilarity: 0.85, autoMerge: false },
    governancePolicy: "tier-1",
    retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
    timeoutSeconds: 300,
    tags: ["memory", "entity", "merge", "dedup"],
    enabled: true,
  },

  // ── AI ──────────────────────────────────────────────────────────────────

  {
    id: "overnight-account-summary",
    name: "Overnight Account Summary",
    category: "ai",
    description: "Generate AI-powered overnight summaries for all active accounts",
    icon: "🌙",
    triggerType: "cron",
    schedule: "0 2 * * *",
    capability: "ai.account.summary",
    input: { model: "gpt-4o", scope: "active", includeSignals: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
    timeoutSeconds: 600,
    tags: ["ai", "summary", "accounts", "nightly"],
    enabled: true,
  },

  {
    id: "opportunity-forecasting",
    name: "Opportunity Forecasting",
    category: "ai",
    description: "Predict close probability for open opportunities using historical data",
    icon: "📈",
    triggerType: "cron",
    schedule: "0 6 * * *",
    capability: "ai.opportunity.forecast",
    input: { lookbackDays: 90, modelVersion: "v2" },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 20000 },
    timeoutSeconds: 300,
    tags: ["ai", "forecast", "opportunity", "revenue"],
    enabled: true,
  },

  // ── Integration ─────────────────────────────────────────────────────────

  {
    id: "connector-health-check",
    name: "Connector Health Check",
    category: "integration",
    description: "Verify all provider connections remain valid and healthy",
    icon: "🔗",
    triggerType: "interval",
    schedule: "every 1h",
    capability: "connector.health.check",
    input: { scope: "all", includeDeprecated: false },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 60,
    tags: ["integration", "health", "connector", "hourly"],
    enabled: true,
  },

  {
    id: "incremental-sync-scheduler",
    name: "Incremental Sync Scheduler",
    category: "integration",
    description: "Run incremental syncs for all active connectors",
    icon: "🔄",
    triggerType: "cron",
    schedule: "*/15 * * * *",
    capability: "sync.start",
    input: { mode: "incremental", scope: "active", maxConcurrent: 5 },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 3000 },
    timeoutSeconds: 120,
    tags: ["integration", "sync", "incremental"],
    enabled: true,
  },

  // ── Infrastructure ──────────────────────────────────────────────────────

  {
    id: "cloudflare-health",
    name: "Cloudflare Health Verification",
    category: "infrastructure",
    description: "Verify all Workers, D1, KV, and Queue services are healthy after deployments",
    icon: "☁️",
    triggerType: "cron",
    schedule: "*/15 * * * *",
    capability: "infra.health.check",
    input: { services: ["workers", "d1", "kv", "queues", "r2"], severity: "all" },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 3000 },
    timeoutSeconds: 60,
    tags: ["infrastructure", "health", "cloudflare", "monitoring"],
    enabled: true,
  },

  {
    id: "backup-verification",
    name: "Backup Verification",
    category: "infrastructure",
    description: "Verify backup integrity and test restore procedures",
    icon: "💾",
    triggerType: "cron",
    schedule: "0 1 * * 0",
    capability: "infra.backup.verify",
    input: { target: ["d1", "kv"], testRestore: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
    timeoutSeconds: 600,
    tags: ["infrastructure", "backup", "verification"],
    enabled: true,
  },

  // ── Governance ──────────────────────────────────────────────────────────

  {
    id: "approval-reminders",
    name: "Approval Reminders",
    category: "governance",
    description: "Escalate unapproved items pending HITL review for over 24 hours",
    icon: "✋",
    triggerType: "cron",
    schedule: "0 9 * * *",
    capability: "governance.approval.remind",
    input: { pendingHours: 24, escalationLevel: "manager" },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 10000 },
    timeoutSeconds: 120,
    tags: ["governance", "approval", "reminders"],
    enabled: true,
  },

  {
    id: "permission-audit",
    name: "Permission Audit",
    category: "governance",
    description: "Scan role assignments and detect over-permissioned accounts",
    icon: "🔒",
    triggerType: "cron",
    schedule: "0 5 * * 1",
    capability: "governance.permission.audit",
    input: { scanRoles: true, scanOAuth: true, maxDrift: 0.1 },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 15000 },
    timeoutSeconds: 300,
    tags: ["governance", "permissions", "audit"],
    enabled: true,
  },

  // ── Security ────────────────────────────────────────────────────────────

  {
    id: "token-expiry-check",
    name: "Token Expiry Check",
    category: "security",
    description: "Scan for expiring API tokens and secrets and trigger rotation workflows",
    icon: "🔑",
    triggerType: "cron",
    schedule: "0 */6 * * *",
    capability: "security.token.expiry",
    input: { warnDaysBefore: 7, criticalDaysBefore: 2, autoRotate: false },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 60,
    tags: ["security", "token", "expiry", "rotation"],
    enabled: true,
  },

  {
    id: "failed-login-analysis",
    name: "Failed Login Analysis",
    category: "security",
    description: "Detect brute-force and suspicious login patterns",
    icon: "🛡️",
    triggerType: "continuous",
    schedule: null,
    pollIntervalSeconds: 300,
    capability: "security.login.analyze",
    input: { windowMinutes: 15, lockoutThreshold: 5 },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 60,
    tags: ["security", "login", "brute-force"],
    enabled: true,
  },

  // ── Workspace ───────────────────────────────────────────────────────────

  {
    id: "daily-workspace-brief",
    name: "Daily Workspace Brief",
    category: "workspace",
    description:
      "Generate a morning summary of workspace activity, health scores, and pending items",
    icon: "☀️",
    triggerType: "cron",
    schedule: "0 8 * * *",
    capability: "workspace.brief.daily",
    input: { tier: "balanced", sections: ["health", "renewals", "escalations", "activity"] },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 120,
    tags: ["workspace", "brief", "morning", "daily"],
    enabled: true,
  },

  {
    id: "weekly-executive-report",
    name: "Weekly Executive Report",
    category: "workspace",
    description:
      "Compile weekly metrics, renewals at risk, and team performance into an executive summary",
    icon: "📊",
    triggerType: "cron",
    schedule: "0 7 * * 1",
    capability: "workspace.report.weekly",
    input: { sections: ["revenue", "health", "escalations", "team", "forecast"] },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
    timeoutSeconds: 300,
    tags: ["workspace", "report", "weekly", "executive"],
    enabled: true,
  },

  // ── Agent ───────────────────────────────────────────────────────────────

  {
    id: "evaluate-completed-plans",
    name: "Evaluate Completed Plans",
    category: "agent",
    description:
      "Review finished plan executions for quality, completeness, and learning extraction",
    icon: "🧠",
    triggerType: "cron",
    schedule: "0 4 * * *",
    capability: "agent.plan.evaluate",
    input: { lookbackDays: 7, extractLearnings: true },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
    timeoutSeconds: 180,
    tags: ["agent", "plans", "evaluation", "learning"],
    enabled: true,
  },

  {
    id: "clean-execution-history",
    name: "Clean Execution History",
    category: "agent",
    description: "Prune stale execution history and optimize workflow metadata storage",
    icon: "🧹",
    triggerType: "cron",
    schedule: "0 5 * * 0",
    capability: "agent.history.clean",
    input: { keepDays: 90, dryRun: false },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 10000 },
    timeoutSeconds: 300,
    tags: ["agent", "history", "cleanup", "retention"],
    enabled: true,
  },

  // ── Marketplace ─────────────────────────────────────────────────────────

  {
    id: "discover-new-connector-versions",
    name: "Discover New Connector Versions",
    category: "marketplace",
    description: "Scan marketplace for updated connector releases and notify operators",
    icon: "🛒",
    triggerType: "cron",
    schedule: "0 10 * * *",
    capability: "marketplace.connector.scan",
    input: { categories: ["crm", "erp", "marketing"], autoUpdate: false },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 10000 },
    timeoutSeconds: 120,
    tags: ["marketplace", "connector", "update", "discovery"],
    enabled: true,
  },

  {
    id: "validate-installed-connectors",
    name: "Validate Installed Connectors",
    category: "marketplace",
    description: "Verify all installed connectors pass marketplace validation criteria",
    icon: "✅",
    triggerType: "interval",
    schedule: "every 24h",
    capability: "marketplace.connector.validate",
    input: { includeDeprecated: false, severity: "all" },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
    timeoutSeconds: 180,
    tags: ["marketplace", "connector", "validation"],
    enabled: true,
  },

  // ── Observability ───────────────────────────────────────────────────────

  {
    id: "aggregate-metrics",
    name: "Aggregate Metrics",
    category: "observability",
    description: "Roll up per-service metrics into organization-level dashboards",
    icon: "📊",
    triggerType: "cron",
    schedule: "*/15 * * * *",
    capability: "observability.metrics.aggregate",
    input: { services: ["pipeline", "connector", "workflow", "gateway"], rollup: "5m" },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 3000 },
    timeoutSeconds: 60,
    tags: ["observability", "metrics", "aggregation"],
    enabled: true,
  },

  {
    id: "error-cluster-analysis",
    name: "Error Clustering",
    category: "observability",
    description: "Group related errors into clusters and surface root-cause candidates",
    icon: "🐛",
    triggerType: "cron",
    schedule: "0 * * * *",
    capability: "observability.errors.cluster",
    input: { lookbackMinutes: 60, minClusterSize: 3 },
    governancePolicy: "auto-approve",
    retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
    timeoutSeconds: 120,
    tags: ["observability", "errors", "clustering", "tracing"],
    enabled: true,
  },
];

// ─── Template Registry ───────────────────────────────────────────────────────

const TEMPLATE_MAP = new Map<string, TaskTemplate>();

for (const template of V0_TEMPLATES) {
  TEMPLATE_MAP.set(template.id, template);
}

/** Get a template by ID. */
export function getTemplate(id: string): TaskTemplate | undefined {
  return TEMPLATE_MAP.get(id);
}

/** List all templates, optionally filtered by category. */
export function listTemplates(category?: string): TaskTemplate[] {
  if (!category) return [...V0_TEMPLATES];
  return V0_TEMPLATES.filter((t) => t.category === category);
}
