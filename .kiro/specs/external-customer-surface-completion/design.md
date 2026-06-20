# External Customer Surface Completion
## Design (Implementation Detail)

## Overview

This design fills in the implementation detail for the v3.7 external-customer surface. The substrate-level architecture is in sister spec continuity-bridge-foundation. This document specifies:

- P0 security remediation (hardcoded JWT key removal)
- tenant_class plumbing and S11 bypass mechanism
- Canonical Handoff Package JSON schema
- Async lifecycle state machine + storage
- Outcome Ingestion API contract + independent timeout guard
- Approval Center (L7) UI architecture
- L4 Memory Hub UI architecture
- D1 schema additions
- De-Supabase final cleanup (env vars + package removal)
- Service binding hygiene

## Architecture (External Customer Loop)

The external customer loop flows: Twin proposes -> Governance evaluates -> User reviews in Approval Center -> Approves -> Adapter serializes Handoff Package -> Customer downloads/receives -> Customer executes on own infra -> Customer POSTs outcome back -> Return loop updates Spine + Memory -> Next session warm-starts.

### Key Architectural Facts (Verified 2026-06-19)

- TenantBrainDO: SQLite DO with tenant_state, active_signals, active_executions, pending_approvals tables. approval_threshold = 0.8, 15-min alarm, marks expired for governance. "No execution bypass; follows HARD GATE."
- GOVERN binding: self-reference (intelligence -> intelligence) because govern merged into intelligence in v3.6. No separate govern worker exists.
- MCP bindings: knowledge has dead MCP -> integratewise-mcp-connector; continuity has dead MCP_CONNECTOR -> integratewise-mcp-connector. Both should point to connector or be removed.
- Supabase in source: ZERO references in services/**/*.ts. All 6 hotspot files already migrated. Remaining: env vars in knowledge/wrangler.toml + packages/supabase/.
- Gateway JWT: OAUTH_PRIVATE_KEY commented out; signJWT falls back to DEFAULT_PRIVATE_JWK (hardcoded). P0 fix required.

## Components and Interfaces

### 1. P0 Security Fix — Gateway JWT Key

Current state: gateway/wrangler.toml has OAUTH_PRIVATE_KEY commented out with note "signJWT will fall back to DEFAULT_PRIVATE_JWK". This hardcoded key must be rotated into Secrets Store.

Fix:
1. Generate new RS256 keypair
2. Store private key in Cloudflare Secrets Store
3. Uncomment OAUTH_PRIVATE_KEY binding in gateway/wrangler.toml (all envs)
4. Remove DEFAULT_PRIVATE_JWK constant from gateway/src/lib/jwt.ts
5. Add runtime check: if secret missing, fail closed (503), never use fallback
6. Rotate/invalidate any tokens signed with the old key

### 2. tenant_class Plumbing

New D1 table and KV cache layer:

```sql
CREATE TABLE IF NOT EXISTS tenant_config (
  tenant_id TEXT PRIMARY KEY,
  tenant_class TEXT NOT NULL CHECK (tenant_class IN ('customer_zero','external')) DEFAULT 'external',
  awaiting_outcome_timeout_seconds INTEGER NOT NULL DEFAULT 3600,
  governance_policy_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

Lookup helper in services/intelligence/src/tenant.ts:
- Read from KV (key: tenant_class:{tenant_id}, TTL 60s)
- On miss: query D1 tenant_config
- Default on any failure: 'external' (fail-safe deny on S11)

### 3. S11 Bypass Guard

Single guard at the dispatch boundary in services/intelligence/src/dispatch.ts:

```typescript
async function dispatch(pkg: HandoffPackage) {
  const tenantClass = await getTenantClass(pkg.tenant_id);
  if (tenantClass === "customer_zero") {
    return enterS11(pkg); // Hermes native execution
  }
  // All other cases: handoff layer
  return enterHandoffLayer(pkg);
}
```

Structured log on every decision. Regression tests for: external, null, undefined, malformed -> all must route to handoff.

### 4. Canonical Handoff Package (Zod schema in packages/types)

```typescript
import { z } from "zod";

export const GovernanceStampSchema = z.object({
  decision_id: z.string().uuid(),
  policy_id: z.string(),
  approver: z.string(),
  decided_at: z.string().datetime(),
  audit_id: z.string().uuid(),
});

export const HandoffPackageSchema = z.object({
  package_id: z.string().uuid(),
  proposal_id: z.string().uuid(),
  tenant_id: z.string(),
  tenant_class: z.enum(["customer_zero", "external"]),
  adapter_target: z.enum(["json", "mcp", "openclaw", "langgraph", "zapier", "n8n"]),
  action: z.object({
    kind: z.string(),
    target: z.string(),
    params: z.record(z.unknown()),
  }),
  evidence: z.array(z.object({
    fact_id: z.string(),
    source_event_id: z.string().optional(),
    confidence: z.number().min(0).max(1).optional(),
  })),
  success_criteria: z.array(z.object({
    id: z.string(),
    description: z.string(),
    verifiable: z.boolean(),
    expected: z.unknown().optional(),
  })),
  governance_stamp: GovernanceStampSchema,
  idempotency_key: z.string(),
  created_at: z.string().datetime(),
  expires_at: z.string().datetime(),
  state: z.enum([
    "PROPOSED", "APPROVED", "EXECUTING",
    "AWAITING_OUTCOME", "COMPLETED", "FAILED", "CANCELLED",
  ]),
});

export type HandoffPackage = z.infer<typeof HandoffPackageSchema>;
```

### 5. Async Lifecycle State Machine (D1)

```sql
CREATE TABLE IF NOT EXISTS handoff_packages (
  package_id TEXT PRIMARY KEY,
  proposal_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  tenant_class TEXT NOT NULL CHECK (tenant_class IN ('customer_zero', 'external')),
  adapter_target TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  state TEXT NOT NULL CHECK (state IN (
    'PROPOSED','APPROVED','EXECUTING',
    'AWAITING_OUTCOME','COMPLETED','FAILED','CANCELLED'
  )),
  idempotency_key TEXT UNIQUE NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS handoff_state_log (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES handoff_packages(package_id),
  from_state TEXT,
  to_state TEXT NOT NULL,
  actor TEXT NOT NULL,
  reason TEXT,
  occurred_at TEXT NOT NULL
);
```

transitionTo(packageId, toState, actor, reason) validates allowed transitions, rejects invalid with 409.

### 6. Outcome Ingestion API (on gateway)

POST /api/v1/handoff/outcome
- Auth: tenant-scoped JWT
- Input: OutcomeEvent { handoff_id, status, evidence[], source, idempotency_key, occurred_at }
- Returns: 200 { package_state, memory_proposal_id } | 401 | 404 | 409 | 422

### 7. Independent AWAITING_OUTCOME Timeout Guard (HandoffTimeoutDO)

Separate from TenantBrainDO (which handles 15-min HITL approval timeouts). HandoffTimeoutDO is per-package, created on EXECUTING -> AWAITING_OUTCOME, with configurable timeout (default 1h from tenant_config.awaiting_outcome_timeout_seconds).

On alarm fire:
- External tenant: transition to FAILED (outcome_timeout), notify user
- Customer Zero: may escalate per CZ policy, still logs/audits

### 8. GOVERN Self-Binding Resolution

Current: GOVERN -> intelligence (self-reference in all envs). Since govern was merged into intelligence, options:
- Option A: Remove the binding entirely (internal calls use direct function imports)
- Option B: Add a comment documenting it as intentional self-reference

Recommended: Option A (remove) — reduces confusion and eliminates a misleading service binding.

### 9. Dead MCP Binding Cleanup

- services/knowledge/wrangler.toml: MCP -> integratewise-mcp-connector (dead — merged into connector)
- services/continuity/wrangler.toml: MCP_CONNECTOR -> integratewise-mcp-connector (dead)

Action: Remove both. If knowledge or continuity need connector access, bind to integratewise-connector instead.

### 10. Approval Center UI (L7)

Built in apps/web/src/components/l7/:
- ApprovalCenter.tsx — Main shell: tabs for Pending/Approved/Awaiting/Completed/Failed
- PendingQueue.tsx — List view of PROPOSED packages
- ProposalDetail.tsx — Action spec, evidence, policy, HITL drawer
- ApproveDispatch.tsx — Adapter selection + dispatch flow
- AuditTrail.tsx — State transition log viewer
- GovernanceStamp.tsx — Stamp display widget

### 11. L4 Memory Hub UI

Built in apps/web/src/components/l4/:
- MemoryHub.tsx — Shell: Search / Propose / Pending / Promoted / Visibility tabs
- MemorySearch.tsx — Hybrid search across org/personal/conversational
- MemoryProposeForm.tsx — Propose form -> memory.propose via MCP layer
- MemoryGovernanceStatus.tsx — Real-time governance state per item
- MemoryVisibilityControls.tsx — Domain scoping, share/unshare

### 12. JSON Handoff Adapter

```typescript
export const JsonAdapter: HandoffAdapter = {
  name: "json",
  serialize(pkg: HandoffPackage): string {
    return JSON.stringify(pkg, null, 2);
  },
  async dispatch(pkg, target: { mode: "download" | "endpoint"; url?: string }) {
    if (target.mode === "download") {
      return { kind: "download", filename: `handoff-${pkg.package_id}.json`, body: this.serialize(pkg) };
    }
    const res = await fetch(target.url!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: this.serialize(pkg),
    });
    return { kind: "endpoint", status: res.status, dispatched_at: new Date().toISOString() };
  },
};
```

### 13. De-Supabase Env Cleanup

services/knowledge/wrangler.toml currently has these secret bindings (all envs):
- SUPABASE_URL
- SUPABASE_SERVICE_KEY / SUPABASE_SERVICE_ROLE_KEY
- SUPABASE_DATABASE_URL

Action: Remove all. Source code already uses env.DB (D1) exclusively. After removal, run check-doctrine.mjs to verify ratchet drops below 2990.

Also: remove packages/supabase/ directory and @integratewise/supabase from turbo config.

## Data Models (D1 schema additions)

```sql
-- See sections 2, 5 above for tenant_config, handoff_packages, handoff_state_log

CREATE TABLE IF NOT EXISTS outcome_events (
  id TEXT PRIMARY KEY,
  package_id TEXT NOT NULL REFERENCES handoff_packages(package_id),
  status TEXT NOT NULL CHECK (status IN ('success','failure','partial')),
  evidence_json TEXT,
  source TEXT NOT NULL,
  idempotency_key TEXT UNIQUE NOT NULL,
  occurred_at TEXT NOT NULL,
  received_at TEXT NOT NULL,
  verified_at TEXT
);

ALTER TABLE org_memory ADD COLUMN handoff_id TEXT;
ALTER TABLE org_memory ADD COLUMN outcome_status TEXT;
```

## Error Handling

- Invalid state transitions: HTTP 409 with current state and allowed transitions.
- Outcome evidence does not satisfy success_criteria: HTTP 422; package still moves per status but verified_at stays null.
- Adapter dispatch failure: transient -> retry; persistent -> EXECUTING -> FAILED.
- Memory writeback failure: retry, log, DLQ; never silently succeed.
- Tenant class lookup failure: fail safe to 'external'.
- Timeout DO cannot reach state machine: alarm retries via DO infrastructure; final failure logged.
- Missing JWT secret: fail closed (503), never use hardcoded fallback.

## Testing Strategy

- Unit: state machine transition table; Zod parse round-trip; JSON adapter idempotency; tenant_class boundary defaults; JWT key loading (no fallback).
- Integration: full loop propose -> approve -> dispatch -> outcome -> memory promotion -> L4 visible.
- Contract: every adapter produces JSON that parses back into valid HandoffPackage.
- Governance: regression — assert no external tenant can enter S11; assert alarm-timeout never mints tokens.
- Timeout: simulate AWAITING_OUTCOME with no callback -> FAILED with outcome_timeout for external.
- Security: assert no hardcoded keys in source after P0 fix; tenant isolation end-to-end.
- Migration: post-cleanup verify no SUPABASE_* in product-plane wrangler configs.

## References

- Sister spec continuity-bridge-foundation
- AGENTS.md DECISION 22-24
- docs/CANONICAL_STATE.md section 3
- docs/tech/DESUPABASE_MIGRATION_PLAN.md
- Verified codebase 2026-06-19
