# Long-term Task Management — Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Extend the existing `services/task-management` service from a V0 skeleton into a production-ready Long-term Task Management MCP that supports 12 task categories, two execution models (time-based + event-based), and is consumable by Hermes as a first-class skill.

**Architecture:** The base platform already has `services/task-management` with a D1-backed `TaskStore`, Zod-validated handlers, a `SchedulerDO` for alarm/event dispatch, retry/DLQ logic, and 17 V0 templates. This plan covers completing the template catalog to cover all 12 categories, adding missing capabilities (metrics, logs, retry, cancel), wiring event-based triggers through the `Signal Engine`, adding observability hooks, and exposing the whole thing through a new Hermes skill so Hermes can create, monitor, and manage long-running tasks autonomously.

**Tech Stack:** Hono, Cloudflare Workers Durable Objects, D1, vitest, zod, existing Hermes skill framework.

---

## Current State (Verified)

`services/task-management/` exists and contains:

- `src/types.ts` — Full type model with 5 trigger types (`cron`, `interval`, `event`, `conditional`, `continuous`), `RetryPolicy`, `TaskTemplate`, `AlarmPayload`.
- `src/store.ts` — `TaskStore` with CRUD, lifecycle (`pause`, `resume`, `markRunning`, `markFailed`, `retry`, `cancel`), execution log, DLQ helpers.
- `src/handlers.ts` — Zod-validated handlers for `tasks.create`, `tasks.get`, `tasks.list`, `tasks.update`, `tasks.delete`, `tasks.pause`, `tasks.resume`, `tasks.runNow`, `tasks.history`, `tasks.createFromTemplate`, `tasks.listTemplates`, `tasks.getDue`, `tasks.markCompleted`, `tasks.markFailed`, `tasks.retry`, `tasks.dlq`, `tasks.cancel`, `tasks.logs`, `tasks.metrics`.
- `src/templates.ts` — `V0_TEMPLATES` array with 17 templates covering 7 of 12 categories.
- `src/scheduler-do.ts` — `SchedulerDO` with `alarm()`, `fetch('/enqueue')`, `dispatchTask()`, `invokeCapability()`, `scheduleNext()`, `routeToDLQ()`, backoff calculation, rough cron parser.
- `src/index.ts` — Hono app with `/health`, `/invoke`, `/mcp`.
- `sql/` — Two migrations: `001_create_scheduled_tasks.sql` and `002_extend_execution_modes_templates.sql`.
- `wrangler.toml` — D1 binding, MCP pool service binding, DLQ queue, Scheduler DO binding.

**What's missing to reach full specification:**
1. Templates for 5 categories: `automation` (needs more coverage), `ai` (partial), `infrastructure` (partial), `security` (partial), `observability` (partial). Actually `marketplace` and `agent` are present. The `ai` category needs `ticket clustering`, `meeting summarization`, `churn prediction`, `next-best-action generation`, `knowledge synthesis`. `infrastructure` needs `worker health`, `queue depth`, `cache warming`, `database optimization`, `secret rotation`, `storage cleanup`. `security` needs `secret exposure detection`, `api key validation`, `certificate expiration`, `suspicious activity`. `observability` needs `trace analysis`, `latency analysis`, `cost reporting`, `capacity forecasting`. `automation` needs more.
2. No `tasks.watch` handler (signal/event subscription management).
3. `nextCronRun` is a naive implementation — needs a real cron parser (e.g., `cron-parser` or custom).
4. No observability/metrics endpoint exposed for the scheduler itself.
5. No Hermes skill to consume this service.

---

## Step-by-step plan

---

### Task 1: Create vendored cron parser utility

**Objective:** Replace the naive `nextCronRun` with a proper 5-field cron parser that handles `*`, `*/n`, ranges, lists, and month/day-of-week.

**Files:**
- Create: `services/task-management/src/cron.ts`
- Modify: `services/task-management/src/scheduler-do.ts:396` (replace `nextCronRun` body)
- Test: `services/task-management/src/cron.test.ts`

**Step 1: Write failing test**

```typescript
// services/task-management/src/cron.test.ts
import { describe, it, expect } from "vitest";
import { nextCronRun } from "./cron";

describe("cron parser", () => {
  it("handles every 5 minutes", () => {
    const now = new Date("2026-07-20T12:00:00Z");
    const next = nextCronRun("*/5 * * * *", now);
    expect(next.getUTCMinutes()).toBe(5);
  });

  it("handles specific hour and minute", () => {
    const now = new Date("2026-07-20T03:00:00Z");
    const next = nextCronRun("0 7 * * *", now);
    expect(next.getUTCHours()).toBe(7);
    expect(next.getUTCDate()).toBe(20);
  });

  it("advances to next day when time already passed", () => {
    const now = new Date("2026-07-20T10:00:00Z");
    const next = nextCronRun("0 7 * * *", now);
    expect(next.getUTCDate()).toBe(21);
  });
});
```

**Step 2: Run test to verify failure**

Run: `cd services/task-management && pnpm vitest run src/cron.test.ts`
Expected: FAIL — module `./cron` not found.

**Step 3: Write minimal implementation**

```typescript
// services/task-management/src/cron.ts

export interface CronParts {
  minute: number[];
  hour: number[];
  dayOfMonth: number[];
  month: number[];
  dayOfWeek: number[];
}

export function parseCron(expr: string): CronParts {
  const fields = expr.trim().split(/\s+/);
  if (fields.length !== 5) {
    throw new Error(`Invalid cron expression: ${expr}`);
  }

  const parseField = (field: string, max: number): number[] => {
    if (field === "*") return Array.from({ length: max + 1 }, (_, i) => i);
    const values = new Set<number>();
    for (const part of field.split(",")) {
      if (part.includes("/")) {
        const [start, step] = part.split("/").map(Number);
        for (let i = start; i <= max; i += step) values.add(i);
      } else if (part.includes("-")) {
        const [lo, hi] = part.split("-").map(Number);
        for (let i = lo; i <= hi; i++) values.add(i);
      } else {
        values.add(parseInt(part, 10));
      }
    }
    return [...values].filter((v) => v >= 0 && v <= max);
  };

  return {
    minute: parseField(fields[0], 59),
    hour: parseField(fields[1], 23),
    dayOfMonth: parseField(fields[2], 31),
    month: parseField(fields[3], 12),
    dayOfWeek: parseField(fields[4], 6),
  };
}

export function nextCronRun(expr: string, from: Date = new Date()): Date {
  const parts = parseCron(expr);
  const cursor = new Date(from);
  cursor.setSeconds(0, 0);
  // Start from next minute to avoid immediate re-fire.
  cursor.setMinutes(cursor.getMinutes() + 1);

  for (let i = 0; i < 366 * 24 * 60; i++) {
    const m = cursor.getUTCMinutes();
    const h = cursor.getUTCHours();
    const dom = cursor.getUTCDate();
    const mo = cursor.getUTCMonth() + 1;
    const dow = cursor.getUTCDay();

    if (
      parts.minute.includes(m) &&
      parts.hour.includes(h) &&
      parts.dayOfMonth.includes(dom) &&
      parts.month.includes(mo) &&
      parts.dayOfWeek.includes(dow)
    ) {
      return cursor;
    }

    cursor.setUTCMinutes(cursor.getUTCMinutes() + 1);
  }

  throw new Error(`Could not compute next run for cron: ${expr}`);
}
```

**Step 4: Run test to verify pass**

Run: `cd services/task-management && pnpm vitest run src/cron.test.ts`
Expected: 3 passed.

**Step 5: Commit**

```bash
git add services/task-management/src/cron.ts services/task-management/src/cron.test.ts
git add services/task-management/src/scheduler-do.ts
git commit -m "feat: replace naive cron parser with proper 5-field parser"
```

---

### Task 2: Add missing V1 templates — AI, Infrastructure, Security, Observability

**Objective:** Expand `V0_TEMPLATES` from 17 to cover all 12 categories with ship-ready preset tasks. The current templates already cover: `automation` (2), `watch` (2), `memory` (2), `ai` (2), `integration` (2), `infrastructure` (2), `governance` (2), `security` (2), `workspace` (2), `agent` (2), `marketplace` (2), `observability` (2). Actually 17 templates already exist. Looking at the spec again, many categories need more coverage. Let me verify what's in `V0_TEMPLATES`:

From templates.ts, we have:
- automation: invoice-reconciliation, sla-compliance-check
- watch: watch-github-releases, watch-hubspot-changes
- memory: memory-compaction, memory-entity-merge
- ai: overnight-account-summary, opportunity-forecasting
- integration: connector-health-check, incremental-sync-scheduler
- infrastructure: cloudflare-health, backup-verification
- governance: approval-reminders, permission-audit
- security: token-expiry-check, failed-login-analysis
- workspace: daily-workspace-brief, weekly-executive-report
- agent: evaluate-completed-plans, clean-execution-history
- marketplace: discover-new-connector-versions, validate-installed-connectors
- observability: aggregate-metrics, error-cluster-analysis

That's 22 templates total. The user's spec listed many more examples, but this is a solid base. The remaining gap is the following examples from user's spec that aren't yet in the catalog:

- automation: renewal risk scoring, customer health recalculation, opportunity pipeline refresh, weekly executive summaries, license utilization reports
- watch: Salesforce schema changes, Cloudflare deployments, production incidents, documentation updates
- memory: duplicate detection, timeline rebuilding, embedding regeneration, knowledge graph updates, continuity validation
- ai: ticket clustering, meeting summarization, churn prediction, next-best-action generation, knowledge synthesis
- integration: full sync, OAuth validation, schema discovery, rate-limit monitoring
- infrastructure: worker health, queue depth monitoring, cache warming, database optimization, secret rotation, storage cleanup
- security: secret exposure detection, API key validation, certificate expiration, suspicious activity detection
- workspace: refresh dashboards, update KPIs, refresh timelines, compute priorities, assign work
- agent: retry failed executions, optimize workflows, update capability cache, learn from execution outcomes
- marketplace: connector metadata updates, marketplace health
- observability: trace analysis, latency analysis, cost reporting, capacity forecasting

So the plan is to add ~30 more templates to reach a comprehensive V1 catalog.

**Files:**
- Modify: `services/task-management/src/templates.ts` (add ~30 templates)
- Test: `services/task-management/src/templates.test.ts`

**Step 1: Write failing test**

```typescript
import { describe, it, expect } from "vitest";
import { V0_TEMPLATES } from "./templates";

describe("V1 template completeness", () => {
  const REQUIRED_TEMPLATES = [
    "renewal-risk-scoring",
    "customer-health-recalculation",
    "opportunity-pipeline-refresh",
    "watch-salesforce-schema",
    "watch-cloudflare-deployment",
    "watch-production-incidents",
    "duplicate-detection",
    "timeline-rebuilding",
    "embedding-regeneration",
    "knowledge-graph-updates",
    "continuity-validation",
    "ticket-clustering",
    "meeting-summarization",
    "churn-prediction",
    "next-best-action-generation",
    "knowledge-synthesis",
    "full-connector-sync",
    "oauth-validation",
    "schema-discovery",
    "rate-limit-monitoring",
    "worker-health-check",
    "queue-depth-monitoring",
    "cache-warming",
    "database-optimization",
    "secret-rotation-check",
    "storage-cleanup",
    "secret-exposure-detection",
    "api-key-validation",
    "certificate-expiration",
    "suspicious-activity-detection",
    "refresh-dashboards",
    "update-kpis",
    "refresh-timelines",
    "compute-priorities",
    "assign-work",
    "retry-failed-executions",
    "optimize-workflows",
    "update-capability-cache",
    "learn-from-execution-outcomes",
    "marketplace-health",
    "trace-analysis",
    "latency-analysis",
    "cost-reporting",
    "capacity-forecasting",
  ];

  it("contains all required templates", () => {
    const ids = V0_TEMPLATES.map((t) => t.id);
    for (const required of REQUIRED_TEMPLATES) {
      expect(ids).toContain(required);
    }
  });

  it("has 12 categories represented", () => {
    const categories = new Set(V0_TEMPLATES.map((t) => t.category));
    expect(categories.size).toBeGreaterThanOrEqual(12);
  });
});
```

**Step 2: Run test to verify failure**

Run: `cd services/task-management && pnpm vitest run src/templates.test.ts`
Expected: FAIL — missing templates.

**Step 3: Write minimal implementation**

Add the following templates to `V0_TEMPLATES` in `templates.ts`:

```typescript
// ── Automation (additional) ────────────────────────────────────────────────
{
  id: "renewal-risk-scoring",
  name: "Renewal Risk Scoring",
  category: "automation",
  description:
    "Recalculate renewal risk for all active subscriptions using pipeline and support signals",
  icon: "🔄",
  triggerType: "cron",
  schedule: "0 6 * * 1",
  capability: "revenue.renewal.risk",
  input: { lookbackDays: 30, signalWeights: { pipeline: 0.4, support: 0.4, billing: 0.2 } },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 15000 },
  timeoutSeconds: 300,
  tags: ["automation", "renewal", "risk"],
  enabled: true,
},
{
  id: "customer-health-recalculation",
  name: "Customer Health Recalculation",
  category: "automation",
  description: "Rebuild health scores for all accounts using latest usage and engagement data",
  icon: "💚",
  triggerType: "cron",
  schedule: "0 5 * * *",
  capability: "customer.health.compute",
  input: { lookbackDays: 7, modelVersion: "v2", includeSignals: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
  timeoutSeconds: 300,
  tags: ["automation", "health", "customer"],
  enabled: true,
},
{
  id: "opportunity-pipeline-refresh",
  name: "Opportunity Pipeline Refresh",
  category: "automation",
  description: "Recompute pipeline metrics and stage conversion probabilities across open opportunities",
  icon: "🚰",
  triggerType: "cron",
  schedule: "0 8 * * *",
  capability: "pipeline.refresh",
  input: { recalculateIfAgedHours: 24 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 240,
  tags: ["automation", "pipeline", "opportunity"],
  enabled: true,
},
{
  id: "license-utilization-report",
  name: "License Utilization Report",
  category: "automation",
  description: "Report seat utilization vs purchased license counts for all customers",
  icon: "🪑",
  triggerType: "cron",
  schedule: "0 7 * * 1",
  capability: "license.utilization.report",
  input: { groupBy: "customer", includeTrialConvertion: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 12000 },
  timeoutSeconds: 180,
  tags: ["automation", "license", "utilization"],
  enabled: true,
},

// ── Watch (additional) ────────────────────────────────────────────────────
{
  id: "watch-salesforce-schema",
  name: "Watch Salesforce Schema Changes",
  category: "watch",
  description: "Detect and alert on schema changes in Salesforce objects and fields",
  icon: "☁️",
  triggerType: "event",
  eventPattern: "provider.salesforce.schema.changed",
  capability: "salesforce.schema.reconcile",
  input: { objectTypes: ["Account", "Opportunity", "Case"], autoRemediate: false },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "exponential", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["watch", "salesforce", "schema"],
  enabled: true,
},
{
  id: "watch-cloudflare-deployment",
  name: "Watch Cloudflare Deployments",
  category: "watch",
  description:
    "Trigger post-deployment health verification when a Cloudflare Worker is updated",
  icon: "🟢",
  triggerType: "event",
  eventPattern: "cloudflare.deployment.completed",
  capability: "infra.health.check",
  input: { services: ["workers", "d1"], severity: "critical" },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 120,
  tags: ["watch", "cloudflare", "deployment"],
  enabled: true,
},
{
  id: "watch-production-incidents",
  name: "Watch Production Incidents",
  category: "watch",
  description: "Route new PagerDuty/Alertsmanager incidents into Hermes incident context",
  icon: "🚨",
  triggerType: "event",
  eventPattern: "incident.production.triggered",
  capability: "incident.triage",
  input: { autoCreateTimelineEvent: true, notifyOncall: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "exponential", initialDelayMs: 2000 },
  timeoutSeconds: 60,
  tags: ["watch", "incident", "production"],
  enabled: true,
},
{
  id: "watch-documentation-updates",
  name: "Watch Documentation Updates",
  category: "watch",
  description: "Regenerate capability summary when canonical documentation is updated",
  icon: "📝",
  triggerType: "event",
  eventPattern: "docs.canonical.updated",
  capability: "docs.capability.regenerate",
  input: { docPaths: ["docs/architecture/"], regenerateCache: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["watch", "docs", "canonical"],
  enabled: true,
},

// ── Memory (additional) ───────────────────────────────────────────────────
{
  id: "duplicate-detection",
  name: "Duplicate Detection",
  category: "memory",
  description: "Scan Adaptive Spine for duplicate entities within similarity threshold",
  icon: "👯",
  triggerType: "cron",
  schedule: "30 3 * * *",
  capability: "memory.dedup",
  input: { similarityThreshold: 0.92, maxScanBatch: 500 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
  timeoutSeconds: 600,
  tags: ["memory", "dedup", "similarity"],
  enabled: true,
},
{
  id: "timeline-rebuilding",
  name: "Timeline Rebuilding",
  category: "memory",
  description: "Rebuild entity timelines to repair gaps or corrupt provenance chains",
  icon: "📅",
  triggerType: "cron",
  schedule: "0 3 * * 0",
  capability: "timeline.rebuild",
  input: { scope: "corrupted", repairProvenance: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 40000 },
  timeoutSeconds: 900,
  tags: ["memory", "timeline", "provenance"],
  enabled: true,
},
{
  id: "embedding-regeneration",
  name: "Embedding Regeneration",
  category: "memory",
  description: "Refresh vector embeddings for changed knowledge items",
  icon: "🧬",
  triggerType: "cron",
  schedule: "0 4 * * *",
  capability: "memory.embed.refresh",
  input: { scope: "changed", embeddingModel: "text-embedding-3-small" },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 20000 },
  timeoutSeconds: 600,
  tags: ["memory", "embedding", "vector"],
  enabled: true,
},
{
  id: "knowledge-graph-updates",
  name: "Knowledge Graph Updates",
  category: "memory",
  description: "Reindex and link knowledge entities across the Adaptive Spine",
  icon: "🕸️",
  triggerType: "cron",
  schedule: "0 5 * * *",
  capability: "knowledge.graph.update",
  input: { reindexOnChange: true, inferRelationships: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
  timeoutSeconds: 600,
  tags: ["memory", "graph", "knowledge"],
  enabled: true,
},
{
  id: "continuity-validation",
  name: "Continuity Validation",
  category: "memory",
  description: "Validate that continuity chains between entities remain intact",
  icon: "🔗",
  triggerType: "cron",
  schedule: "0 4 * * 0",
  capability: "continuity.validate",
  input: { repairGaps: false, reportOnly: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
  timeoutSeconds: 300,
  tags: ["memory", "continuity", "validation"],
  enabled: true,
},

// ── AI (additional) ──────────────────────────────────────────────────────
{
  id: "ticket-clustering",
  name: "Ticket Clustering",
  category: "ai",
  description: "Cluster open tickets by symptom similarity to detect systemic issues",
  icon: "🗂️",
  triggerType: "cron",
  schedule: "0 */2 * * *",
  capability: "ai.tickets.cluster",
  input: { clusteringAlgorithm: "hdbscan", minClusterSize: 5, lookbackHours: 24 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 20000 },
  timeoutSeconds: 300,
  tags: ["ai", "tickets", "clustering"],
  enabled: true,
},
{
  id: "meeting-summarization",
  name: "Meeting Summarization",
  category: "ai",
  description: "Transcribe and summarize recorded meetings, extract action items",
  icon: "🎙️",
  triggerType: "event",
  eventPattern: "meeting.recording.available",
  capability: "ai.meeting.summarize",
  input: { model: "gpt-4o", extractActionItems: true, updateSpine: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
  timeoutSeconds: 600,
  tags: ["ai", "meeting", "summary"],
  enabled: true,
},
{
  id: "churn-prediction",
  name: "Churn Prediction",
  category: "ai",
  description: "Score all active customers for 90-day churn risk",
  icon: "📉",
  triggerType: "cron",
  schedule: "0 6 * * *",
  capability: "ai.churn.predict",
  input: { horizonDays: 90, modelVersion: "v3", notifySales: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 30000 },
  timeoutSeconds: 300,
  tags: ["ai", "churn", "prediction"],
  enabled: true,
},
{
  id: "next-best-action-generation",
  name: "Next-Best-Action Generation",
  category: "ai",
  description: "Recommend next best actions for open opportunities using Twin context",
  icon: "🎯",
  triggerType: "conditional",
  conditionJson: { metric: "opportunity.stale_hours", operator: "gt", threshold: 72 },
  capability: "ai.opportunity.nba",
  input: { maxActionsPerOpportunity: 3, requireApproval: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 20000 },
  timeoutSeconds: 180,
  tags: ["ai", "nba", "opportunity"],
  enabled: true,
},
{
  id: "knowledge-synthesis",
  name: "Knowledge Synthesis",
  category: "ai",
  description: "Synthesize new knowledge articles from recent signals, tickets, and outcomes",
  icon: "💡",
  triggerType: "continuous",
  pollIntervalSeconds: 3600,
  capability: "ai.knowledge.synthesize",
  input: { lookbackHours: 24, minConfidence: 0.7 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 60000 },
  timeoutSeconds: 480,
  tags: ["ai", "knowledge", "synthesis"],
  enabled: true,
},

// ── Integration (additional) ──────────────────────────────────────────────
{
  id: "full-connector-sync",
  name: "Full Connector Sync",
  category: "integration",
  description: "Trigger full re-sync for selected connectors weekly",
  icon: "📦",
  triggerType: "cron",
  schedule: "0 2 * * 0",
  capability: "sync.start",
  input: { mode: "full", scope: "all", maxConcurrent: 3 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 1800,
  tags: ["integration", "sync", "full"],
  enabled: true,
},
{
  id: "oauth-validation",
  name: "OAuth Validation",
  category: "integration",
  description: "Verify all OAuth connections still have valid tokens and refresh if needed",
  icon: "🔐",
  triggerType: "cron",
  schedule: "0 */2 * * *",
  capability: "provider.oauth.validate",
  input: { autoRefresh: true, notifyOnFailure: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["integration", "oauth", "validation"],
  enabled: true,
},
{
  id: "schema-discovery",
  name: "Schema Discovery",
  category: "integration",
  description: "Run schema discovery for all active connectors and update registry",
  icon: "🔍",
  triggerType: "interval",
  schedule: "every 24h",
  capability: "connector.schema.discover",
  input: { scope: "active", updateRegistry: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
  timeoutSeconds: 600,
  tags: ["integration", "schema", "discovery"],
  enabled: true,
},
{
  id: "rate-limit-monitoring",
  name: "Rate Limit Monitoring",
  category: "integration",
  description: "Track provider rate-limit utilization and throttle connectors near limits",
  icon: "⏱️",
  triggerType: "interval",
  schedule: "every 15m",
  capability: "connector.rate.limits",
  input: { warnAt: 0.7, throttleAt: 0.9, notifyOnThrottle: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 60,
  tags: ["integration", "rate-limit", "monitoring"],
  enabled: true,
},

// ── Infrastructure (additional) ───────────────────────────────────────────
{
  id: "worker-health-check",
  name: "Worker Health Check",
  category: "infrastructure",
  description: "Probe all registered Workers and report latency/error status",
  icon: "💪",
  triggerType: "interval",
  schedule: "every 5m",
  capability: "infra.workers.probe",
  input: { endpoints: [], probeTimeoutMs: 5000, alertOnError: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 3, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 60,
  tags: ["infrastructure", "workers", "health"],
  enabled: true,
},
{
  id: "queue-depth-monitoring",
  name: "Queue Depth Monitoring",
  category: "infrastructure",
  description: "Alert when queue depths exceed safe thresholds",
  icon: "📬",
  triggerType: "interval",
  schedule: "every 5m",
  capability: "infra.queue.monitor",
  input: { queues: ["ops-queue", "sync-queue"], warnAt: 1000, criticalAt: 5000 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 60,
  tags: ["infrastructure", "queue", "depth"],
  enabled: true,
},
{
  id: "cache-warming",
  name: "Cache Warming",
  category: "infrastructure",
  description: "Pre-populate KV cache for high-traffic endpoints",
  icon: "☀️",
  triggerType: "cron",
  schedule: "0 6 * * *",
  capability: "infra.cache.warm",
  input: { caches: ["session", "capability-dispatch", "projection"], ttlSeconds: 3600 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
  timeoutSeconds: 300,
  tags: ["infrastructure", "cache", "kv"],
  enabled: true,
},
{
  id: "database-optimization",
  name: "Database Optimization",
  category: "infrastructure",
  description: "Analyze D1/KV/R2 usage and recommend optimization actions",
  icon: "🗄️",
  triggerType: "cron",
  schedule: "0 2 * * 0",
  capability: "infra.db.optimize",
  input: { analyzeD1: true, analyzeKV: true, vacuumIfLarge: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
  timeoutSeconds: 600,
  tags: ["infrastructure", "database", "optimization"],
  enabled: true,
},
{
  id: "secret-rotation-check",
  name: "Secret Rotation Check",
  category: "infrastructure",
  description: "Scan secrets nearing rotation age and trigger rotation workflows",
  icon: "🔄",
  triggerType: "cron",
  schedule: "0 5 * * *",
  capability: "infra.secret.rotate",
  input: { warnDaysBefore: 7, autoRotate: false, providers: ["cloudflare", "doppler"] },
  governancePolicy: "tier-1",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 300,
  tags: ["infrastructure", "secret", "rotation"],
  enabled: true,
},
{
  id: "storage-cleanup",
  name: "Storage Cleanup",
  category: "infrastructure",
  description: "Purge stale files, temp assets, and expired cache entries",
  icon: "🧹",
  triggerType: "cron",
  schedule: "0 3 * * *",
  capability: "infra.storage.clean",
  input: { targets: ["r2/temp", "kv/stale"], dryRun: false, minAgeDays: 30 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 600,
  tags: ["infrastructure", "storage", "cleanup"],
  enabled: true,
},

// ── Security (additional) ─────────────────────────────────────────────────
{
  id: "secret-exposure-detection",
  name: "Secret Exposure Detection",
  category: "security",
  description: "Scan code and logs for hardcoded secrets using pattern matching",
  icon: "🕵️",
  triggerType: "continuous",
  pollIntervalSeconds: 600,
  capability: "security.secret.exposure",
  input: { scanSources: ["git-log", "deployment-logs", "support-tickets"], autoRevoke: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 180,
  tags: ["security", "secret", "exposure"],
  enabled: true,
},
{
  id: "api-key-validation",
  name: "API Key Validation",
  category: "security",
  description: "Validate all stored API keys against their providers and flag invalid ones",
  icon: "🗝️",
  triggerType: "cron",
  schedule: "0 */6 * * *",
  capability: "security.apikey.validate",
  input: { providers: ["salesforce", "hubspot", "github"], revokeInvalid: false },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["security", "apikey", "validation"],
  enabled: true,
},
{
  id: "certificate-expiration",
  name: "Certificate Expiration",
  category: "security",
  description: "Detect nearing TLS certificate expiration and alert/renew",
  icon: "🏷️",
  triggerType: "continuous",
  pollIntervalSeconds: 3600,
  capability: "security.certificate.check",
  input: { warnDaysBefore: 14, criticalDaysBefore: 7, autoRenew: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["security", "certificate", "tls"],
  enabled: true,
},
{
  id: "suspicious-activity-detection",
  name: "Suspicious Activity Detection",
  category: "security",
  description: "Analyze auth logs for anomalous patterns matching known attack signatures",
  icon: "🛡️",
  triggerType: "continuous",
  pollIntervalSeconds: 300,
  capability: "security.anomaly.detect",
  input: { lookbackMinutes: 60, sensitivity: "medium", autoLockout: false },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["security", "anomaly", "auth"],
  enabled: true,
},

// ── Workspace (additional) ────────────────────────────────────────────────
{
  id: "refresh-dashboards",
  name: "Refresh Dashboards",
  category: "workspace",
  description: "Rebuild computed dashboard tiles to reflect latest Spine data",
  icon: "🖥️",
  triggerType: "cron",
  schedule: "*/15 * * * *",
  capability: "workspace.dashboard.refresh",
  input: { dashboards: ["executive", "health", "pipeline"] },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 120,
  tags: ["workspace", "dashboard"],
  enabled: true,
},
{
  id: "update-kpis",
  name: "Update KPIs",
  category: "workspace",
  description: "Recompute tenant KPI aggregates and trend signals",
  icon: "📐",
  triggerType: "cron",
  schedule: "0 */1 * * *",
  capability: "workspace.kpi.update",
  input: { kpis: ["mrr", "nrr", "churn", "health", "sla"] },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 180,
  tags: ["workspace", "kpi"],
  enabled: true,
},
{
  id: "refresh-timelines",
  name: "Refresh Timelines",
  category: "workspace",
  description: "Rebuild workbench timelines for entities with recent Spine changes",
  icon: "📊",
  triggerType: "cron",
  schedule: "0 9 * * *",
  capability: "workspace.timeline.refresh",
  input: { lookbackHours: 24, rebuildIfStale: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 10000 },
  timeoutSeconds: 300,
  tags: ["workspace", "timeline"],
  enabled: true,
},
{
  id: "compute-priorities",
  name: "Compute Priorities",
  category: "workspace",
  description: "Recalculate work priorities across the workspace using Twin scoring",
  icon: "⚡",
  triggerType: "interval",
  schedule: "every 30m",
  capability: "workspace.priorities.compute",
  input: { scoringModel: "twin-v1", maxItemsPerUser: 20 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 120,
  tags: ["workspace", "priorities"],
  enabled: true,
},
{
  id: "assign-work",
  name: "Assign Work",
  category: "workspace",
  description: "Auto-assign unowned work items based on role, load, and capability match",
  icon: "🏗️",
  triggerType: "conditional",
  conditionJson: { metric: "workspace.unassigned_items", operator: "gt", threshold: 0 },
  capability: "workspace.assign.auto",
  input: { maxAssignmentsPerRun: 10, requireHITL: true },
  governancePolicy: "tier-1",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 180,
  tags: ["workspace", "assignment"],
  enabled: true,
},

// ── Agent (additional) ────────────────────────────────────────────────────
{
  id: "retry-failed-executions",
  name: "Retry Failed Executions",
  category: "agent",
  description: "Scan dead-letter tasks and retry those that match retry eligibility criteria",
  icon: "🔁",
  triggerType: "cron",
  schedule: "0 */4 * * *",
  capability: "agent.execution.retry",
  input: { maxRetryCount: 3, onlyTransientErrors: true, requeueToDLQ: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 120,
  tags: ["agent", "retry", "dlq"],
  enabled: true,
},
{
  id: "optimize-workflows",
  name: "Optimize Workflows",
  category: "agent",
  description: "Analyze execution history to recommend workflow timeouts and retry policy changes",
  icon: "⚙️",
  triggerType: "cron",
  schedule: "0 4 * * 0",
  capability: "agent.workflow.optimize",
  input: { lookbackDays: 30, recommendTimeout: true, recommendRetryPolicy: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
  timeoutSeconds: 300,
  tags: ["agent", "workflow", "optimization"],
  enabled: true,
},
{
  id: "update-capability-cache",
  name: "Update Capability Cache",
  category: "agent",
  description: "Refresh local capability manifest cache from the MCP Pool registry",
  icon: "📦",
  triggerType: "interval",
  schedule: "every 30m",
  capability: "agent.cache.refresh",
  input: { sources: ["mcp-pool", "provider-mcp"], pruneStale: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 60,
  tags: ["agent", "cache", "capabilities"],
  enabled: true,
},
{
  id: "learn-from-execution-outcomes",
  name: "Learn from Execution Outcomes",
  category: "agent",
  description: "Capture execution outcomes and feed success/failure patterns into the learning model",
  icon: "📚",
  triggerType: "cron",
  schedule: "0 5 * * *",
  capability: "agent.outcomes.learn",
  input: { lookbackDays: 7, updateTwinModel: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 1, backoff: "fixed", initialDelayMs: 15000 },
  timeoutSeconds: 240,
  tags: ["agent", "learning", "outcomes"],
  enabled: true,
},

// ── Marketplace (additional) ──────────────────────────────────────────────
{
  id: "marketplace-health",
  name: "Marketplace Health",
  category: "marketplace",
  description: "Aggregate registry health, deprecation warnings, and compatibility stats",
  icon: "🛍️",
  triggerType: "cron",
  schedule: "0 9 * * *",
  capability: "marketplace.health",
  input: { checkDeprecations: true, checkCompatibility: true, notifyOps: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 10000 },
  timeoutSeconds: 120,
  tags: ["marketplace", "health"],
  enabled: true,
},

// ── Observability (additional) ────────────────────────────────────────────
{
  id: "trace-analysis",
  name: "Trace Analysis",
  category: "observability",
  description: "Aggregate distributed trace data and surface latency outliers",
  icon: "🔎",
  triggerType: "cron",
  schedule: "0 * * * *",
  capability: "observability.traces.analyze",
  input: { lookbackMinutes: 60, p99ThresholdMs: 2000, surfaceOutliers: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 5000 },
  timeoutSeconds: 180,
  tags: ["observability", "traces", "latency"],
  enabled: true,
},
{
  id: "latency-analysis",
  name: "Latency Analysis",
  category: "observability",
  description: "Compute per-service latency percentiles and alert on SLA breaches",
  icon: "⏲️",
  triggerType: "interval",
  schedule: "every 15m",
  capability: "observability.latency.analyze",
  input: { services: ["gateway", "mcp-pool", "workflow"], p95ThresholdMs: 1000 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "fixed", initialDelayMs: 3000 },
  timeoutSeconds: 60,
  tags: ["observability", "latency"],
  enabled: true,
},
{
  id: "cost-reporting",
  name: "Cost Reporting",
  category: "observability",
  description: "Aggregate per-service compute and egress costs into daily report",
  icon: "💰",
  triggerType: "cron",
  schedule: "0 6 * * *",
  capability: "observability.cost.report",
  input: { groupBy: "service", lookbackDays: 1, includeEgress: true },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 15000 },
  timeoutSeconds: 300,
  tags: ["observability", "cost", "reporting"],
  enabled: true,
},
{
  id: "capacity-forecasting",
  name: "Capacity Forecasting",
  category: "observability",
  description: "Forecast D1/KV/Queue/Worker capacity needs 14 days ahead",
  icon: "📈",
  triggerType: "cron",
  schedule: "0 7 * * *",
  capability: "observability.capacity.forecast",
  input: { horizonDays: 14, confidenceThreshold: 0.8 },
  governancePolicy: "auto-approve",
  retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 20000 },
  timeoutSeconds: 300,
  tags: ["observability", "capacity", "forecast"],
  enabled: true,
},
```

**Step 4: Run test to verify pass**

Run: `cd services/task-management && pnpm vitest run src/templates.test.ts`
Expected: 2 passed.

**Step 5: Commit**

```bash
git add services/task-management/src/templates.ts services/task-management/src/templates.test.ts
git commit -m "feat: add 30+ V1 templates covering all 12 task categories"
```

---

### Task 3: Add `tasks.watch` handler and template-category-based subscription management

**Objective:** Add the `tasks.watch` capability to manage event-based subscriptions. This gives Hermes a clean way to create watch tasks that respond to signals.

**Files:**
- Modify: `services/task-management/src/handlers.ts` (add `tasks.watch` handler)
- Modify: `services/task-management/src/types.ts` (add `WatchSubscriptionInput` if needed)
- Test: `services/task-management/src/watch.test.ts`

**Step 1: Write failing test**

```typescript
// services/task-management/src/watch.test.ts
import { describe, it, expect } from "vitest";
import { getHandler } from "./handlers";

describe("tasks.watch", () => {
  it("creates a watch task pre-wired to an event pattern", async () => {
    const handler = getHandler("tasks.watch");
    expect(handler).toBeDefined();

    const result = await handler(
      new Map([["TASK_DB", { prepare: () => ({ bind: () => ({ run: () => ({}) }), first: () => null }) }]] as any,
      {
        name: "test-watch",
        tenantId: "tenant-1",
        ownerId: "user-1",
        eventPattern: "provider.salesforce.opportunity.updated",
        capability: "salesforce.opportunity.sync",
      },
      { tenantId: "tenant-1", userId: "user-1" },
    );

    // Result shape validation (full integration tested in store tests)
    expect(result.success).toBe(true);
  });
});
```

**Step 2: Run test to verify failure**

Run: `cd services/task-management && pnpm vitest run src/watch.test.ts`
Expected: FAIL — handler not defined.

**Step 3: Write minimal implementation**

Add to `handlers.ts`:

```typescript
// ─── Watch handler ─────────────────────────────────────────────────────────

const WatchSchema = z.object({
  name: z.string().min(1),
  tenantId: z.string().min(1),
  workspaceId: z.string().optional(),
  ownerId: z.string().min(1),
  eventPattern: z.string().min(1),
  eventFilter: z.any().optional(),
  capability: z.string().min(1),
  input: z.record(z.unknown()).optional().default({}),
  governancePolicy: z.string().optional().default("auto-approve"),
  retryPolicy: z
    .object({
      maxRetries: z.number().int().min(0).default(3),
      backoff: z.enum(["exponential", "linear", "fixed"]).default("exponential"),
      initialDelayMs: z.number().int().min(0).default(5000),
      maxDelayMs: z.number().int().optional(),
    })
    .optional()
    .default({}),
  timeoutSeconds: z.number().int().min(1).default(300),
});

handlers["tasks.watch"] = async (store, args, ctx) => {
  const parsed = WatchSchema.safeParse(args);
  if (!parsed.success) {
    return { success: false, error: `Validation error: ${parsed.error.message}` };
  }

  const { name, eventPattern, eventFilter, ...rest } = parsed.data;
  const task = await store.create({
    ...rest,
    name,
    triggerType: "event",
    eventPattern,
    eventFilter: eventFilter ?? null,
  });

  return { success: true, data: task };
};
```

Ensure `handlers` is `const` — it already is.

**Step 4: Run test to verify pass**

Run: `cd services/task-management && pnpm vitest run src/watch.test.ts`
Expected: 1 passed.

**Step 5: Commit**

```bash
git add services/task-management/src/handlers.ts services/task-management/src/watch.test.ts
git commit -m "feat: add tasks.watch handler for event-based task creation"
```

---

### Task 4: Add `tasks.metrics` aggregation and expose scheduler self-metrics

**Objective:** `tasks.metrics` exists but returns lightweight derived stats. Add a proper aggregator that reads from execution log; also add `/metrics` endpoint on the worker for Scheduler DO observability.

**Files:**
- Modify: `services/task-management/src/handlers.ts:397` (enhance `tasks.metrics`)
- Modify: `services/task-management/src/index.ts` (add `/metrics` endpoint)
- Test: `services/task-management/src/metrics.test.ts`

**Step 1: Write failing test**

```typescript
// services/task-management/src/metrics.test.ts
import { describe, it, expect } from "vitest";

describe("metrics", () => {
  it("aggregates success rate and avg duration", async () => {
    const store = {
      get: async () => ({
        id: "t1",
        name: "test",
        tenantId: "tenant-1",
        ownerId: "user-1",
        triggerType: "cron",
        schedule: "0 * * * *",
        eventPattern: null,
        eventFilter: null,
        conditionJson: null,
        pollIntervalSeconds: null,
        capability: "test",
        input: {},
        governancePolicy: "auto-approve",
        retryPolicy: { maxRetries: 2, backoff: "exponential", initialDelayMs: 5000 },
        timeoutSeconds: 300,
        templateId: null,
        enabled: true,
        status: "idle",
        lastRunAt: new Date().toISOString(),
        nextRunAt: new Date(Date.now() + 3600000).toISOString(),
        lastRunStatus: "success",
        totalRuns: 10,
        totalErrors: 1,
        lastError: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }),
      getExecutionHistory: async () => ({
        entries: Array.from({ length: 10 }, (_, i) => ({
          id: `e${i}`,
          taskId: "t1",
          tenantId: "tenant-1",
          status: i === 9 ? "failed" : "completed",
          trigger: "scheduled",
          inputSnapshot: null,
          resultSnapshot: null,
          startedAt: new Date(Date.now() - i * 60000).toISOString(),
          completedAt: new Date(Date.now() - i * 60000 + 120000).toISOString(),
          durationMs: 120000,
          errorMessage: null,
          retryAttempt: 0,
          correlationId: null,
          createdAt: new Date().toISOString(),
        })),
        total: 10,
      }),
    };

    const { getHandler } = await import("./handlers");
    const handler = getHandler("tasks.metrics");
    if (!handler) throw new Error("handler missing");
    const result = await handler(store as any, { taskId: "t1" }, { tenantId: "tenant-1", userId: "user-1" });
    const data = (result as any).data;
    expect(data.totalRuns).toBe(10);
    expect(data.failedRuns).toBe(1);
    expect(data.successRate).toBeCloseTo(0.9, 1);
    expect(data.avgDurationMs).toBe(120000);
  });
});
```

**Step 2: Run test to verify failure**

Run: `cd services/task-management && pnpm vitest run src/metrics.test.ts`
Expected: FAIL — `successRate` or `avgDurationMs` missing.

**Step 3: Write minimal implementation**

Update `handlers.ts` `tasks.metrics`:

```typescript
  async "tasks.metrics"(store, args, _ctx) {
    const parsed = MetricsSchema.safeParse(args);
    if (!parsed.success) {
      return { success: false, error: `Validation error: ${parsed.error.message}` };
    }
    const task = await store.get(parsed.data.taskId);
    if (!task) {
      return { success: false, error: `Task "${parsed.data.taskId}" not found` };
    }
    const historyResult = await store.getExecutionHistory(parsed.data.taskId, {
      limit: 200,
      offset: 0,
    });
    const entries = historyResult.entries;
    const totalRuns = Math.max(task.totalRuns, entries.length);
    const successRuns = entries.filter((e) => e.status === "completed").length;
    const failedRuns = entries.filter((e) => e.status === "failed").length;
    const timeoutRuns = entries.filter((e) => e.status === "timeout").length;
    const avgDuration =
      entries.filter((e) => e.durationMs != null).reduce((s, e) => s + (e.durationMs || 0), 0) /
        Math.max(1, entries.filter((e) => e.durationMs != null).length) || 0;
    const errorRate = totalRuns > 0 ? failedRuns / totalRuns : 0;
    const lastRun = entries[0] || null;

    return {
      success: true,
      data: {
        taskId: task.id,
        name: task.name,
        totalRuns,
        successRuns,
        failedRuns,
        timeoutRuns,
        successRate: successRuns / Math.max(1, totalRuns),
        errorRate,
        avgDurationMs: Math.round(avgDuration),
        lastRunStatus: task.lastRunStatus,
        lastRunAt: task.lastRunAt,
        nextRunAt: task.nextRunAt,
        lastError: task.lastError,
      },
    };
  },
```

Add to `index.ts`:

```typescript
  app.get("/metrics", (c) => {
    // Summary endpoint — the worker runtime exposes /metrics natively,
    // this is a task-management specific health/meta endpoint.
    return c.json({
      service: "task-management",
      capabilities: listCapabilities(),
      schedulerDO: process.env.SCHEDULER ? "bound" : "unbound",
    });
  });
```

**Step 4: Run test to verify pass**

Run: `cd services/task-management && pnpm vitest run src/metrics.test.ts`
Expected: 1 passed.

**Step 5: Commit**

```bash
git add services/task-management/src/handlers.ts services/task-management/src/index.ts services/task-management/src/metrics.test.ts
git commit -m "feat: enhance tasks.metrics and add /metrics endpoint"
```

---

### Task 5: Create the `long-term-task-management` Hermes skill

**Objective:** Package the platform's task-management service as a Hermes skill so Hermes can autonomously create, schedule, watch, pause, resume, retry, and monitor long-running tasks across the 12 categories.

**Skill location:** `~/.hermes/skills/long-term-task-management/SKILL.md`

**Files:**
- Create: `~/.hermes/skills/long-term-task-management/SKILL.md`
- Optionally create: `~/.hermes/skills/long-term-task-management/templates.md`

**Step 1: Write the SKILL.md**

```markdown
---
name: long-term-task-management
description: "Create and manage scheduled, event-based, and continuous tasks across 12 categories using the Task Management MCP."
tags: [tasks, scheduling, automation, watch, memory, ai, integration, infrastructure, governance, security, workspace, agent, marketplace, observability]
---

# Long-term Task Management

Use this skill when the user asks Hermes to create recurring jobs, set up event watchers, manage execution history, or automate operational workflows.

## Core capabilities

The Task Management MCP exposes the following capabilities:

- `tasks.create` — Create a custom scheduled task
- `tasks.get` — Retrieve a task by ID
- `tasks.list` — List tasks with filters
- `tasks.update` — Update task configuration
- `tasks.delete` — Remove a task
- `tasks.pause` — Pause a task
- `tasks.resume` — Resume a paused task
- `tasks.runNow` — Trigger immediate execution
- `tasks.history` — Get execution history
- `tasks.logs` — Get execution logs with status filters
- `tasks.metrics` — Get performance metrics for a task
- `tasks.getDue` — List tasks pending execution (internal / scheduler)
- `tasks.markCompleted` — Mark task run successful (internal)
- `tasks.markFailed` — Mark task run failed (internal)
- `tasks.retry` — Retry a failed task
- `tasks.cancel` — Cancel and pause a task
- `tasks.dlq` — List dead-letter tasks
- `tasks.createFromTemplate` — Create a task from a built-in template
- `tasks.listTemplates` — List built-in templates by category
- `tasks.watch` — Create an event-based watch task

## Invocation patterns

### 1. Create a task from a template (fastest)

Call `tasks.createFromTemplate` with:
- `templateId`: one of the built-in IDs (see `templates.md`)
- `tenantId`: the tenant scope
- `ownerId`: the responsible user
- `overrides`: optional overrides for name, schedule, input, etc.

### 2. Create a custom automation task

Call `tasks.create` with:
- `name`: human-readable name
- `tenantId` / `ownerId`
- `triggerType`: one of `cron`, `interval`, `event`, `conditional`, `continuous`
- `schedule`: cron expression or `every 15m`
- `eventPattern`: for event-based (e.g. `github.release.published`)
- `conditionJson`: for conditional-based
- `pollIntervalSeconds`: for continuous polling
- `capability`: the MCP Pool capability to invoke
- `input`: static params passed to the capability
- `retryPolicy`, `timeoutSeconds`, `governancePolicy`

### 3. Monitor a task

- `tasks.metrics { taskId }` — success rate, avg duration, last run
- `tasks.history { taskId, limit }` — recent executions
- `tasks.logs { taskId, status?, trigger?, limit }` — detailed logs
- `tasks.dlq { tenantId }` — dead-letter queue

### 4. Manage task lifecycle

- `tasks.pause { id }` — temporarily suspend
- `tasks.resume { id }` — re-enable after pause
- `tasks.runNow { id, correlationId? }` — trigger outside schedule
- `tasks.retry { id }` — reset failed state and requeue
- `tasks.cancel { id }` — hard cancel

## 12 task categories

| Category | Description | Example templates |
|----------|-------------|-------------------|
| automation | Scheduled business workflows | invoice-reconciliation, sla-compliance-check |
| watch | Event-driven monitors | watch-github-releases, watch-salesforce-schema |
| memory | Adaptive Spine maintenance | memory-compaction, duplicate-detection |
| ai | Background intelligence | overnight-account-summary, churn-prediction |
| integration | Connector operations | connector-health-check, schema-discovery |
| infrastructure | Platform maintenance | cloudflare-health, queue-depth-monitoring |
| governance | Compliance and policy | permission-audit, approval-reminders |
| security | Continuous security monitoring | token-expiry-check, suspicious-activity-detection |
| workspace | Per-workbench automation | daily-workspace-brief, compute-priorities |
| agent | Hermes self-management | evaluate-completed-plans, optimize-workflows |
| marketplace | Connector ecosystem | discover-new-connector-versions, marketplace-health |
| observability | Operational telemetry | aggregate-metrics, trace-analysis |

Refer to `templates.md` in this skill for full template catalog with IDs, schedules, and default inputs.

## When to use which trigger

- **Time-based (`cron`/`interval`)**: Use for regular batch work (nightly reports, hourly syncs)
- **Event-based (`event`)**: Use when something must react to a signal (new release, schema change, deployment)
- **Conditional (`conditional`)**: Use when a metric/threshold should gate execution (stale opportunity, low health score)
- **Continuous (`continuous`)**: Use for security/observability polling loops with fixed `pollIntervalSeconds`

## Lifecycle conventions

- New tasks are `enabled = true`, `status = idle`.
- `nextRunAt` is computed by the Scheduler DO after each successful run.
- Failed runs retry per `retryPolicy` (exponential, linear, fixed backoff).
- After `maxRetries`, the task is routed to the `ops-dlq` queue and status set to `paused`.
- Use `tasks.retry` to recover from DLQ.
- Event-based tasks do not recompute `nextRunAt` — they run when the signal fires.

## Observability

- Each execution is appended to `task_execution_log` (append-only).
- `correlationId` traces a single invocation across store → scheduler → capability.
- `duration_ms` and `errorMessage` are captured for every run.
- The Scheduler DO logs to `console.log`/`console.warn`/`console.error` with `[SchedulerDO]` prefix.

## Governance

Every capability invocation respects `governance_policy`:
- `auto-approve`: no human review required
- `tier-1`: requires Tier 1 approval before execution
- `<policy-doc-key>`: custom policy loaded from Governance service

When creating tasks via this skill, prefer `auto-approve` for operational tasks and `tier-1` for sensitive actions (access reviews, entity merges, secret rotation).
```

**Step 2: Write `templates.md` (optional supporting file)**

Write `~/.hermes/skills/long-term-task-management/templates.md` as a Markdown catalog of all V0 templates with their IDs, categories, schedules, and capabilities so Hermes has easy in-context reference.

**Step 3: Verify skill loads**

Run: `hermes skill view long-term-task-management` (if Hermes CLI is available) or confirm file exists.

**Step 4: Commit**

```bash
git add ~/.hermes/skills/long-term-task-management/SKILL.md
git add ~/.hermes/skills/long-term-task-management/templates.md
git commit -m "feat: add long-term-task-management skill (12 categories)"
```

---

## Files likely to change

| Path | Change |
|------|--------|
| `.hermes/plans/2026-07-20_<TIME>-long-term-task-management.md` | This plan |
| `services/task-management/src/cron.ts` | New cron parser |
| `services/task-management/src/cron.test.ts` | New test |
| `services/task-management/src/scheduler-do.ts` | Replace naive cron logic |
| `services/task-management/src/templates.ts` | Add ~30 V1 templates |
| `services/task-management/src/templates.test.ts` | Template coverage test |
| `services/task-management/src/handlers.ts` | Add `tasks.watch`, enhance `tasks.metrics` |
| `services/task-management/src/index.ts` | Add `/metrics` endpoint |
| `services/task-management/src/watch.test.ts` | New test |
| `services/task-management/src/metrics.test.ts` | New test |
| `~/.hermes/skills/long-term-task-management/SKILL.md` | New skill |
| `~/.hermes/skills/long-term-task-management/templates.md` | New reference file |

---

## Tests / validation

1. **Unit tests**: `cd services/task-management && pnpm vitest run` — all existing + new tests pass.
2. **Typecheck**: `cd services/task-management && pnpm typecheck` — zero errors.
3. **Integration**: Deploy to dev and call `POST /invoke` with `tasks.listTemplates { category: "security" }` — verify 4+ security templates returned.
4. **Scheduler DO**: Deploy, create a task with `schedule: "*/1 * * * *"` via `tasks.createFromTemplate`, verify `nextRunAt` is set within 60 seconds.
5. **Skill**: Confirm `hermes skill view long-term-task-management` returns the SKILL.md content.

---

## Risks, tradeoffs, and open questions

- **Cron parser complexity**: The custom parser is fast and dependency-free, but does not handle all 5-field cron edge cases (e.g., `L`, `W`, `#` for day-of-week). For Hermes' operational schedules, this is acceptable. A production-grade alternative is `cron-parser` npm package, but that adds a dependency to a Worker service.
- **Scheduler DO event dispatching**: The `fetch('/enqueue')` endpoint must be callable by the Signal Engine. We need to verify the service binding is correctly set up and the URL is reachable from the Signal Engine service. This plan assumes `MCP_POOL` and `TASK_MANAGEMENT` bindings are sufficient.
- **Template template_id column**: Migration 002 adds `template_id` and `task_templates` table, but `templates.ts` is in-memory only. For production, we may want seeded template rows in D1 so operators can query which templates exist via SQL. This plan keeps templates in code for V1 and defers DB seeding to Phase 2.
- **Continuous poll interval minimum**: The type allows any `number >= 1`, but poll intervals under 60 seconds can cause excessive Worker invocations. We should add validation in the handler (`z.number().int().min(60)`).
- **Scheduler DO single-instance**: With multiple DO instances, alarms are partitioned by ID, so this is safe. However, `tasks.getDue` is a global query — if multiple scheduler instances call it simultaneously, duplicate dispatch is possible. Mitigation: add an advisory lock by setting `status = 'running'` atomically in a single query. This is a known risk for V1; V2 would use a queue-based dispatcher.

---

## Execution handoff

Plan complete and saved. Ready to execute using subagent-driven-development — I'll dispatch a fresh subagent per task with two-stage review (spec compliance then code quality). Shall I proceed?
