> **ARCHIVED — historical reference, not canon.** Imported 2026-11-15 from the 2026-07-27 IntegrateWise Canonical Update Pack (claude.ai Project `Core docs/Archive.zip`). Original SHA-256 prefix `afcb60760ead19c6`; the text below is byte-identical to the original. Authority: superseded per record S-01 in [`DECISION-AND-SUPERSESSION-REGISTER.md`](../../DECISION-AND-SUPERSESSION-REGISTER.md); current owners are listed in [`DOCUMENTATION-UPDATE-REGISTER.md`](../../DOCUMENTATION-UPDATE-REGISTER.md).

# IntegrateWise — Adaptive Workbench and Platform Auto-Tuning Specification

**Freeze date:** 2026-07-27  
**Status:** Canonical behavior specification

## 1. Purpose

Most workspace products require the user to move from a blank environment to an effective operating model through manual setup, page building, field selection, connector configuration, workflow design and repeated reorganization.

IntegrateWise must compress that journey.

The Auto-Tuning system continuously evaluates the difference between:

```text
Current operating state
and
Best policy-compliant working state for this user and organization
```

It then applies, proposes or queues bounded changes that improve the Workbench and runtime without compromising canonical truth, authority, stability or explainability.

## 2. The two coordinated tuning domains

### 2.1 Workbench/UI Auto-Tuning Agent

Tunes the user-facing working shell and view base.

Targets include:

- default landing view;
- visible Work projections;
- view type: table, board, timeline, page, record, queue or canvas;
- field ordering and density;
- saved filters and grouping;
- information hierarchy;
- pinned records and favorites;
- capability placement;
- Twin entry points;
- alert and notification prioritization;
- focus mode and progressive disclosure;
- empty-state removal through seeded minimum structures;
- quick actions and next-best work;
- mobile or narrow-screen adaptation;
- user-specific shortcuts.

### 2.2 Spine/Runtime Auto-Tuner

Tunes the runtime behavior that supplies the Workbench.

Targets include:

- connector polling and webhook priority;
- initial and incremental hydration sequence;
- entity-resolution thresholds;
- cache and bundle policy;
- projection precomputation;
- indexing and retrieval strategy;
- capability routing;
- model/provider selection within policy;
- queue priority and retry policy;
- memory retrieval scope;
- knowledge refresh cadence;
- sync batching and reconciliation windows;
- telemetry sampling;
- cost/latency/quality trade-offs.

“Spine Auto-Tuning” does not mean autonomous physical schema mutation or silent canonical redefinition. Structural changes remain versioned, additive and governed.

## 3. Control-plane architecture

```text
Usage, outcome and runtime signals
              │
              ▼
      Signal Collection Layer
              │
              ▼
       Feature / State Builder
              │
              ▼
         Tuning Evaluator
              │
      ┌───────┼────────┐
      │       │        │
      ▼       ▼        ▼
 Deterministic  Heuristic  AI-assisted
 rules          optimizer  recommendation
      │       │        │
      └───────┼────────┘
              ▼
        Policy and Risk Gate
              │
      ┌───────┼─────────────┐
      │       │             │
      ▼       ▼             ▼
 Auto-apply  User proposal  Admin/governance proposal
      │       │             │
      └───────┼─────────────┘
              ▼
      Versioned Tuning Change
              │
              ▼
    Projection / Runtime Compiler
              │
              ▼
        Controlled Rollout
              │
              ▼
    Measure → Compare → Keep/Rollback
```

## 4. Inputs and signals

### 4.1 User behavior signals

- repeatedly opened views;
- fields frequently inspected or edited;
- filters and sort orders recreated by the user;
- records pinned or searched repeatedly;
- actions taken after specific signals;
- ignored alerts and dismissed recommendations;
- Twin questions and assignments;
- accepted, edited or rejected Twin proposals;
- manual navigation sequences;
- time spent reconstructing context;
- keyboard and shortcut usage;
- role or responsibility changes.

### 4.2 Organizational signals

- department policy;
- current company lifecycle stage;
- operating cadence;
- active goals and priorities;
- governance thresholds;
- connector coverage;
- data completeness;
- approval and escalation patterns;
- common workflows across similar roles;
- Customer Zero operating patterns.

### 4.3 Runtime signals

- projection latency;
- connector health;
- queue lag;
- cache hit ratio;
- retrieval quality;
- model latency, cost and error rate;
- capability completion and verification rate;
- sync conflicts;
- stale data rate;
- hydration completeness;
- reconciliation delay;
- auto-tuning rollback rate.

## 5. Tuning state model

Every tuning change follows a versioned state machine.

```text
OBSERVED
→ CANDIDATE
→ EVALUATED
→ POLICY_CHECKED
→ PROPOSED or AUTO_APPROVED
→ DEPLOYED_TO_COHORT
→ MEASURED
→ ACCEPTED or ROLLED_BACK
→ LEARNED
```

A tuning record should include:

```typescript
interface TuningChange {
  tuningChangeId: string;
  tenantId: string;
  workspaceId: string;
  userId?: string;

  domain: "WORKBENCH" | "PROJECTION" | "RUNTIME" | "ROUTING";
  target: string;
  scope: "USER" | "ROLE" | "DEPARTMENT" | "TENANT" | "PLATFORM";

  previousVersion: string;
  candidateVersion: string;
  diff: Record<string, unknown>;

  evidence: Array<{
    signalType: string;
    signalRef: string;
    weight?: number;
  }>;

  expectedOutcome: string;
  riskClass: "LOW" | "MEDIUM" | "HIGH" | "STRUCTURAL";
  approvalMode: "AUTO" | "USER" | "ADMIN" | "GOVERNANCE";

  rollout: {
    cohort?: string;
    startedAt?: string;
    observationWindow?: string;
  };

  metrics: Record<string, number>;
  rollbackRef?: string;
  status: string;
}
```

## 6. Auto-apply boundary

### Low-risk changes that may auto-apply

Examples:

- remember a user-selected default view;
- reorder fields within a personal view;
- prefetch a repeatedly opened projection;
- tune cache TTL within platform bounds;
- adjust non-consequential alert ranking;
- surface a frequently used capability;
- collapse low-value panels;
- select a lower-latency model for a non-consequential summarization path within policy;
- increase retry backoff within approved limits.

Low-risk auto-applied changes must remain visible in a “What changed” record and reversible.

### Changes requiring user confirmation

Examples:

- adding or removing a visible Work view;
- changing default grouping used for daily work;
- changing notification delivery behavior;
- promoting a saved personal pattern to a persistent role view;
- enabling a new Twin shortcut or recurring suggestion;
- changing focus or density modes across devices.

### Changes requiring administrator/governance approval

Examples:

- modifying department-wide projection policy;
- changing capability authority or approval thresholds;
- enabling a new execution provider;
- changing memory retention or promotion policy;
- changing connector scopes;
- changing shared record layouts that alter required fields;
- changing model/provider policy for sensitive data;
- changing sync conflict resolution strategy.

### Prohibited autonomous changes

- deleting mandatory Base Spine fields or entities;
- modifying canonical identity or provenance semantics;
- granting permissions;
- lowering governance thresholds without approval;
- enabling direct Twin writes to canonical truth;
- disabling audit, traceability or verification;
- bypassing the Projection Engine;
- silently changing institutional memory;
- hiding required approvals or compliance controls;
- executing structural data migrations without a versioned release process.

## 7. Workbench composition contract

The Projection Engine composes a Workbench from:

```text
Base Spine
+ Expansion registry
+ User identity and role
+ Department and industry context
+ Active object or workflow
+ Permissions and entitlements
+ Memory and knowledge scopes
+ Available capabilities
+ Governance policy
+ Tuning profile
```

The Auto-Tuning system modifies the **tuning profile and versioned projection configuration**, not the canonical data directly.

### Canonical Workbench payload areas

- workspace and identity context;
- department and role;
- entities and relationships;
- tables and view definitions;
- timeline and activity;
- memory and knowledge bundles;
- capabilities and action schemas;
- governance requirements;
- approvals and decisions;
- Twin context;
- readiness and data coverage;
- provenance;
- tuning metadata and explainability.

## 8. UI behavior principles

### 8.1 Stable orientation

The user should not lose orientation because the system is adaptive. Therefore:

- global navigation labels remain stable;
- changes are gradual rather than wholesale;
- personal changes are undoable;
- shared changes are versioned;
- the UI can explain why a view or capability was surfaced;
- previous layouts remain recoverable;
- critical controls remain in predictable locations.

### 8.2 Progressive optimization

```text
Activation state
→ Minimum useful Workbench
→ Data-aware Workbench
→ Role-optimized Workbench
→ Organization-aware Workbench
→ Continuously tuned Workbench
```

The system must always be useful at the minimum state. More data should enrich the workspace, not unlock basic coherence.

### 8.3 Twin as silent partner

The Twin should observe active context and prepare value without requiring constant chat.

It may:

- preassemble context;
- surface a brief;
- propose a next action;
- prepare a draft;
- detect a conflict;
- identify missing evidence;
- queue a recommendation;
- explain a tuning change.

It should not dominate the UI or force every workflow through a chat panel.

## 9. Optimization objectives

The tuning evaluator should use a constrained multi-objective score rather than a single engagement metric.

```text
Optimization score
=
Context reconstruction reduction
+ Task completion improvement
+ Verified capability success
+ Information relevance
+ User acceptance
+ Runtime reliability
- Cognitive disruption
- Cost growth
- Latency
- Governance risk
- Rollback probability
```

No objective may override mandatory governance or data-ownership constraints.

## 10. Required telemetry

At minimum:

- time to first useful Workbench;
- time to optimized state;
- number of manual setup actions;
- recommendation acceptance rate;
- user override rate;
- rollback rate;
- task/capability completion delta;
- projection latency delta;
- retrieval quality delta;
- model cost and latency delta;
- stale context rate;
- navigation entropy;
- alert actionability;
- data coverage;
- sync conflict rate;
- governance exceptions.

## 11. Implementation components

The Auto-Tuning system should be implemented as existing platform responsibilities plus one control-plane package/service, not as a second product architecture.

Recommended components:

- `tuning-signal-collector`;
- `tuning-profile-store`;
- `tuning-evaluator`;
- `tuning-policy-gate`;
- `projection-config-compiler`;
- `runtime-tuning-adapter`;
- `tuning-rollout-manager`;
- `tuning-observability`;
- Workbench change log and rollback UI.

These may initially be packages inside the existing runtime and later be separated only if operational scale requires it.

## 12. Initial release scope

For Customer Zero, limit auto-tuning to:

1. default view selection;
2. field ordering and density;
3. capability surfacing;
4. notification ranking;
5. Workbench prefetch and cache policy;
6. connector hydration priority;
7. model routing for low-risk summarize/classify paths;
8. Twin brief timing based on operating cadence;
9. reversible personal layout changes;
10. recommendation-only mode for shared and structural changes.

Do not begin with autonomous shared-schema, permission, governance or institutional-memory changes.
