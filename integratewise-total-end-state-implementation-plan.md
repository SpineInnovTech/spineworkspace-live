# IntegrateWise Total End State Implementation Plan

## The Self-Organizing Workspace for Human–AI Collaborative Work

**Built over the Adaptive Spine, empowered by One Auth Connectivity, the Capability Fabric, and the Continuity Platform, and continuously operated through the IntegrateWise Loop.**

IntegrateWise is the Self-Organizing Workspace where humans and AI work against the same governed organizational context. The Workspace continuously organizes the right entities, relationships, evidence, knowledge, memory, views, canvases, skills, agents, workflows, pipelines, and tool capabilities around the active role, department, industry, work, and policy context.

“Self-organizing” does not mean uncontrolled autonomy. The system may observe, resolve, connect, prioritize, project, recommend, draft, simulate, and prepare actions. Canonical truth changes and external execution remain evidence-backed, permission-aware, governed, auditable, and reconciled.

```text
Self-Organizing Workspace
  └── Human–AI collaborative work experience
        └── Adaptive Spine
              ├── One Auth Connectivity
              ├── Capability Fabric
              ├── Continuity Platform
              └── IntegrateWise Loop
                    Observe → Orient → Decide → Govern → Act → Reconcile → Learn → Reorganize
```

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one operational continuity system in which One Access connects the tenant ecosystem once, canonical entities and evidence hydrate the Spine, the Projection Engine composes the correct domain Workbench, contextual Twin/OODA interactions prepare governed work, and reconciled outcomes continuously update the Spine.

**Architecture:** `www`, `auth`, and `platform` are separately owned shared surfaces. The 18 operational subdomains are projections rendered by one `apps/web` runtime; they share the same identity, Common navigation, platform services, context contracts, capability fabric, governance, and execution path. Entity 360 is a derived, maturity-gated multi-entity projection—not a day-one entity, fixed route, or mandatory Twin dependency.

**Tech Stack:** TypeScript, React 19, Next.js 16, Cloudflare Workers/D1/KV/R2/Queues/Durable Objects, PostgreSQL/Neon where authoritative relational storage is required, pnpm/Turborepo, Vitest, Testing Library, Playwright, JSON Schema, OpenAPI.

**Normative application/agent amendment:** [`universal-integratewise-application-and-agent-model.md`](universal-integratewise-application-and-agent-model.md) reconciles the three shared microfrontend compositions, four shared runtime capabilities, host/projection model, one Twin Orchestrator, five bounded platform-agent families, cognitive/tool capability planes, truth membranes, and exact Governance/execution/reconciliation ownership. It is subordinate to architecture v2.2 until landed through the versioned architecture-change process.

## Global Constraints

- Preserve the runtime boundary: `Browser → Gateway → Projection Engine → Spine` for reads and `Browser/Twin → governed command → Capability Fabric → owning integration/host → reconciliation → Spine` for writes.
- Do not deploy donor applications independently and do not copy donor shells, authentication, direct database clients, or provider-specific backend assumptions into `apps/web`.
- Do not treat every noun as an entity. A canonical entity requires durable identity and lifecycle.
- Day one contains canonical entities, external identities, relationships, evidence, provenance, lifecycle events, freshness, and uncertainty.
- Entity 360 requires multiple resolved canonical entities and sufficient evidence. It must expose `not_formed`, `forming`, `partial`, `formed`, and `degraded` states.
- Entity 360 must disclose coverage, freshness, provenance, confidence, uncertainty, missing relationship classes, and unresolved links. It must never manufacture a complete 360 from sample data.
- Knowledge and Memory remain distinct. Signals, state, events, proposals, evidence, and relationships are not silently promoted into canonical entity types.
- The Projection Engine is the sole composer of Workbench context. Browser code cannot read D1, PostgreSQL, R2, KV, Vectorize, or provider APIs directly.
- The Workbench varies by `hostname × role × department × industry × active entity/work × policy × permissions × available capabilities`.
- Common navigation is shared across all operational subdomains. Work navigation comes from the active projection. Platform navigation is shared and points to `platform.spineworkspace.com` ownership.
- The contextual interaction slot exists at section, object, selection, and canvas-block level. `Approve` renders only for a concrete pending proposal/action that requires authority.
- `Capability`, `Tool`, `Integration`, and `Action` are separate contracts.
- Host-owned credentials and secrets remain inside the owning host. Only descriptors, opaque route references, intent, context, evidence, approval, execution status, and results traverse the Spine network.
- PR #128 and PR #130 are already part of `origin/main`; do not cherry-pick their commits again. Reconstruct only the still-useful parts of PR #129 against current `origin/main`.
- Do not push, merge, deploy, change DNS, or mutate production data without a separate explicit user request.

---

## Canonical hostname and application contract

```text
spineworkspace.com
│
├── www.spineworkspace.com
│     Public marketing → apps/marketing
│
├── auth.spineworkspace.com
│     One Access → apps/auth plus the canonical One Access runtime
│
├── platform.spineworkspace.com
│     Platform control plane → apps/platform
│
├── founder.spineworkspace.com
├── sales.spineworkspace.com
├── cs.spineworkspace.com
├── marketing.spineworkspace.com
├── finance.spineworkspace.com
├── operations.spineworkspace.com
├── product.spineworkspace.com
├── engineering.spineworkspace.com
├── account-success.spineworkspace.com
├── technical-account-success.spineworkspace.com
├── business-intelligence.spineworkspace.com
├── campaigns.spineworkspace.com
├── knowledge-management.spineworkspace.com
├── revops.spineworkspace.com
├── support.spineworkspace.com
├── brandstore.spineworkspace.com
├── book-of-records.spineworkspace.com
├── ops.spineworkspace.com
│     All 18 operational projections → apps/web
│
└── future projections → projection registration, not a new app by default
```

Unknown hostnames must fail closed with an unconfigured-projection response. A hostname must never silently fall back to Founder, Customer Zero, or another projection.

## Live Entity versus Entity 360

A **Live Entity** is a canonical entity whose current operational state is continuously refreshed from permitted sources. It can exist on day one with one resolved identity and honest provenance.

```text
Live Entity
= canonical identity
+ lifecycle state
+ external identities
+ source provenance
+ freshness/sync status
+ evidence
+ known relationships
+ unresolved-link state
```

A Live Entity is not a 360. Entity 360 is a later derived projection formed from a multi-entity relationship graph after domain formation policy passes.

## Canonical end-to-end runtime

```text
One Access
  → host/ecosystem discovery
  → connection and capability descriptors
  → load/normalize/identity resolution
  → canonical entities + external identities + evidence + relationships + events
  → Spine
  → knowledge/memory/business context
  → Projection Engine
  → Common + domain Work + permitted Platform links
  → contextual Human/Twin interaction
  → governed proposal/action
  → owning host or direct IntegrateWise integration
  → provider acknowledgement
  → reconciliation and evidence
  → Spine observes the new state
```

## Findings that determine this plan

1. The role package is a useful mapping seed but not an executable source of truth. It repeats 16 entities, 16 sections, 64 click contexts, 74 capabilities, and 272 tuple-field rows per role; all delivery rows are unbuilt and all verification values are zero.
2. Its master chain hardcodes `record click → Entity360`, and every role workbook hardcodes a section-four `/entity_360` route. This is superseded by the corrected progressive formation contract.
3. The package labels business objects, state, signals, decisions, approvals, metrics, and risks as the same `Role domain entity` class. These must be reclassified before schema generation.
4. The package contains 257 SQL files with 31 repeated basenames plus mutually incompatible generic tables, typed tables, Entity 360 views, identity providers, and demo seeds. It is an archive, not an ordered migration lane.
5. `origin/main` includes merge commit `c0d560993ed6024d0c43fc4999f54c47ce66d3a2` for PR #130 and merge commit `6c25ed91f89981c48cb046017875045ea8e3269a` for PR #128.
6. The current local `main` is 60 commits behind `origin/main` and contains untracked `apps/web/components/shell/` and `apps/web/lib/nav.ts`; implementation must not overwrite those files.
7. `origin/main` has the 18-host registry and rich donor inventory, but the canonical catch-all route renders a metadata card. The declared domain-view test imports a missing `DomainViewShell` implementation.
8. Existing global Twin panes, sticky four-button footers, and top-level Twin buttons violate the contextual interaction requirement.
9. `packages/types/src/entity360.ts` states that Twin reads only Entity 360. This is obsolete: Twin reads an Active Context Bundle and may receive a formed Entity 360 as one optional derived projection.

## Target file structure

```text
docs/architecture/
├── TOTAL_END_STATE_CONTRACT.md
├── ENTITY_CONTEXT_AND_360_CONTRACT.md
├── WORKBENCH_INTERACTION_CONTRACT.md
└── DONOR_MIGRATION_REGISTER.md

packages/context-contracts/
├── package.json
├── index.ts
├── src/active-context.ts
├── src/entity-context.ts
├── src/entity360-formation.ts
├── src/tool-capability.ts
└── src/*.test.ts

packages/spine-schema/src/
├── object-kind.ts
├── entity-policy.ts
├── entities.ts
└── registry.ts

packages/projection-engine/src/
├── projection-engine.ts
├── types.ts
├── resolvers/projection-profile-resolver.ts
├── resolvers/entity360-formation-resolver.ts
├── assemblers/active-context-assembler.ts
└── *.test.ts

services/context-fetch/src/
├── index.ts
├── request-validator.ts
├── context-plan.ts
└── entity360-gate.ts

services/gateway/src/
├── context-fetch.ts
├── projections.ts
├── connected-ecosystem.ts
└── internal/capability-execution.ts

apps/web/
├── components/context-actions/context-action-slot.tsx
├── components/context-actions/proposal-approval-card.tsx
├── components/projections/domain-view-shell.tsx
├── components/projections/entity-context-panel.tsx
├── components/domain-views/<projection>/<view>-adapter.tsx
├── lib/projection-registry/runtime-contract.ts
├── lib/projection-registry/view-bindings.ts
└── app/(workspace)/[...view]/page.tsx

packages/workbench-config/src/
├── hosts.ts
├── navigation.ts
├── projection-profile.ts
└── types.ts

packages/operational-bindings/
├── package.json
├── index.ts
├── src/skill.ts
├── src/agent.ts
├── src/workflow.ts
├── src/pipeline.ts
├── src/view-binding.ts
└── src/*.test.ts
```

---

### Task 1: Establish a clean, reviewable implementation baseline

**Files:**
- Preserve without modification: `/Users/nirmal/Github/integratewise-live/apps/web/components/shell/`
- Preserve without modification: `/Users/nirmal/Github/integratewise-live/apps/web/lib/nav.ts`
- Create at execution time: clean worktree `/Users/nirmal/Github/integratewise-live-end-state`

**Interfaces:**
- Consumes: `origin/main` at or after `6c25ed91f89981c48cb046017875045ea8e3269a`.
- Produces: branch `codex/end-state-projection-runtime` with PR #128 and #130 already in history.

- [ ] **Step 1: Verify the user worktree remains untouched**

```bash
git -C /Users/nirmal/Github/integratewise-live status --short --branch
git -C /Users/nirmal/Github/integratewise-live rev-parse HEAD
git -C /Users/nirmal/Github/integratewise-live rev-parse origin/main
```

Expected: local `main` is behind `origin/main`; the two untracked user paths remain present.

- [ ] **Step 2: Create an isolated worktree using the required worktree skill**

```bash
git -C /Users/nirmal/Github/integratewise-live worktree add /Users/nirmal/Github/integratewise-live-end-state -b codex/end-state-projection-runtime origin/main
```

- [ ] **Step 3: Prove PR #128 and #130 are ancestors**

```bash
git -C /Users/nirmal/Github/integratewise-live-end-state merge-base --is-ancestor c0d560993ed6024d0c43fc4999f54c47ce66d3a2 HEAD
git -C /Users/nirmal/Github/integratewise-live-end-state merge-base --is-ancestor 6c25ed91f89981c48cb046017875045ea8e3269a HEAD
```

Expected: both commands exit zero. Do not cherry-pick either merge commit.

- [ ] **Step 4: Record PR #129 as reconstruction input**

Compare its changed files against `origin/main`; copy only behavior that survives Tasks 2–11. Do not use a whole-branch cherry-pick because its manifest overlap and UI assumptions predate the latest inventory and Entity 360 correction.

- [ ] **Step 5: Commit only the baseline decision record produced by Task 2**

---

### Task 2: Freeze the total end-state and supersession rules

**Files:**
- Create: `docs/architecture/TOTAL_END_STATE_CONTRACT.md`
- Create: `docs/architecture/ENTITY_CONTEXT_AND_360_CONTRACT.md`
- Create: `docs/architecture/WORKBENCH_INTERACTION_CONTRACT.md`
- Create: `scripts/verify-total-end-state-contract.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: the hostname topology, continuity loop, entity correction, capability distinctions, and contextual interaction law.
- Produces: machine-checked architectural invariants used by later tasks.

- [ ] **Step 1: Write the failing architecture test**

The test must assert that the contract files contain all 18 operational hosts, the three shared hosts, the five Entity 360 states, `Gateway → Projection Engine → Spine`, and the rule that approval requires a proposal.

```js
assert.equal(operationalHosts.size, 18)
assert.match(entityContract, /not_formed.*forming.*partial.*formed.*degraded/s)
assert.match(interactionContract, /Approve.*pending proposal/s)
assert.match(systemContract, /Gateway.*Projection Engine.*Spine/s)
```

- [ ] **Step 2: Run the test and confirm it fails because the contract files do not exist**

```bash
node --test scripts/verify-total-end-state-contract.test.mjs
```

- [ ] **Step 3: Write the three normative contracts**

The documents must include explicit `Supersedes` sections naming:

- fixed per-role Entity 360 navigation;
- `Twin ONLY reads Entity360`;
- global/sticky four-button controls;
- role workbook `Role domain entity` classification;
- direct browser database/provider reads;
- independent donor app deployment;
- generic fallback to another projection when hostname resolution fails.

- [ ] **Step 4: Add `verify:total-end-state` to the root scripts and run it**

```json
"verify:total-end-state": "node --test scripts/verify-total-end-state-contract.test.mjs"
```

- [ ] **Step 5: Commit**

```bash
git add docs/architecture package.json scripts/verify-total-end-state-contract.test.mjs
git commit -m "docs: freeze IntegrateWise total end-state contract"
```

---

### Task 3: Replace the workbook's noun-as-entity model with canonical object classification

**Files:**
- Create: `packages/spine-schema/src/object-kind.ts`
- Create: `packages/spine-schema/src/entity-policy.ts`
- Create: `packages/spine-schema/src/object-kind.test.ts`
- Modify: `packages/spine-schema/src/entities.ts`
- Modify: `packages/spine-schema/src/registry.ts`
- Modify: `packages/spine-schema/src/index.ts`

**Interfaces:**
- Consumes: a candidate type name and lifecycle metadata from connector normalization or mapping imports.
- Produces: `CanonicalObjectDefinition` with an explicit object kind; only `kind: "entity"` enters the canonical entity registry.

- [ ] **Step 1: Write failing classification tests**

```ts
expect(classify("Organization")).toBe("entity")
expect(classify("Person")).toBe("entity")
expect(classify("Opportunity")).toBe("entity")
expect(classify("Customer")).toBe("relationship_role")
expect(classify("Pipeline Stage")).toBe("state")
expect(classify("Health Score")).toBe("signal")
expect(classify("Meeting Occurred")).toBe("event")
expect(classify("Twin Recommendation")).toBe("proposal")
expect(classify("Source Record")).toBe("evidence")
```

- [ ] **Step 2: Define the contract**

```ts
export type CanonicalObjectKind =
  | "entity"
  | "relationship"
  | "relationship_role"
  | "external_identity"
  | "event"
  | "state"
  | "signal"
  | "decision"
  | "proposal"
  | "evidence"
  | "knowledge"
  | "memory"

export interface CanonicalObjectDefinition {
  id: string
  kind: CanonicalObjectKind
  hasDurableIdentity: boolean
  hasLifecycle: boolean
  sourceTypes: string[]
  version: number
}
```

- [ ] **Step 3: Enforce the entity admission rule**

`kind: "entity"` must require both `hasDurableIdentity` and `hasLifecycle`. Customer, prospect, vendor, partner, and employee roles bind to Person/Organization through relationships rather than duplicate base entities.

- [ ] **Step 4: Run focused tests and typecheck**

```bash
pnpm exec vitest run packages/spine-schema/src/object-kind.test.ts
pnpm --filter @integratewise/spine-schema typecheck
```

- [ ] **Step 5: Commit**

```bash
git add packages/spine-schema
git commit -m "feat(spine): enforce canonical object classification"
```

---

### Task 4: Introduce Entity Context and maturity-gated Entity 360 contracts

**Files:**
- Create: `packages/context-contracts/package.json`
- Create: `packages/context-contracts/index.ts`
- Create: `packages/context-contracts/src/entity-context.ts`
- Create: `packages/context-contracts/src/entity360-formation.ts`
- Create: `packages/context-contracts/src/entity360-formation.test.ts`
- Modify: `packages/types/src/entity360.ts`
- Modify: `packages/types/src/index.ts`

**Interfaces:**
- Consumes: one anchor entity, resolved related entities, typed relationships, evidence, provenance, freshness, confidence, coverage, and policy.
- Produces: an always-honest `EntityContext` plus an optional `Entity360Projection` only when formation policy permits it.

- [ ] **Step 1: Write formation tests**

```ts
expect(assess(anchorOnly).state).toBe("not_formed")
expect(assess(anchorPlusOneRelated).state).toBe("forming")
expect(assess(multipleButInsufficientEvidence).state).toBe("partial")
expect(assess(completeFreshGraph).state).toBe("formed")
expect(assess(previouslyFormedButStale).state).toBe("degraded")
expect(assembleEntity360(anchorOnly)).toBeNull()
```

- [ ] **Step 2: Define the formation contract**

Set the new package name to `@integratewise/context-contracts` and give it `test` and `typecheck` scripts.

```ts
export type Entity360FormationState =
  | "not_formed"
  | "forming"
  | "partial"
  | "formed"
  | "degraded"

export interface Entity360FormationAssessment {
  state: Entity360FormationState
  anchorEntityId: string
  resolvedRelatedEntityCount: number
  requiredRelationshipGroups: string[]
  satisfiedRelationshipGroups: string[]
  missingRelationshipGroups: string[]
  unresolvedLinks: Array<{ sourceRef: string; reason: string }>
  coverage: number
  freshness: number
  confidence: number
  evidenceCount: number
  evaluatedAt: string
  policyVersion: string
}
```

The policy must require at least two distinct resolved related canonical entities. Domain policies may require more and may require specific relationship groups.

- [ ] **Step 3: Remove the obsolete Twin-only dependency**

Replace the `Twin ONLY reads from Entity360` principle with: Twin reads `ActiveContextBundle`; a formed Entity 360 is an optional derived member of that bundle.

- [ ] **Step 4: Run tests and typechecks**

```bash
pnpm --filter @integratewise/context-contracts test
pnpm --filter @integratewise/types typecheck
```

- [ ] **Step 5: Commit**

```bash
git add packages/context-contracts packages/types
git commit -m "feat(context): gate Entity 360 on multi-entity formation"
```

---

### Task 5: Correct the bounded Active Context Bundle and context-fetch service

**Files:**
- Create: `packages/context-contracts/src/active-context.ts`
- Create: `packages/context-contracts/src/active-context.test.ts`
- Create: `services/context-fetch/src/request-validator.ts`
- Create: `services/context-fetch/src/context-plan.ts`
- Create: `services/context-fetch/src/entity360-gate.ts`
- Create: `services/context-fetch/src/context-fetch.test.ts`
- Modify: `services/context-fetch/src/index.ts`
- Modify: `services/context-fetch/migrations/0001_tenant_linked_views.sql`
- Create: `services/gateway/src/context-fetch.ts`
- Modify: `services/gateway/src/index.ts`

**Interfaces:**
- Consumes: authenticated tenant/principal, projection/view, selected object, relationship traversal limits, requested context scopes, and return state.
- Produces: bounded `ActiveContextBundle` with `entityContext` and optional `entity360`; never a fabricated full graph.

- [ ] **Step 1: Write failing service tests**

Cover tenant mismatch, direct-store access rejection, relationship traversal depth, redaction, stale sources, unresolved links, absent Entity 360, formed Entity 360, and evidence-bound AI output.

- [ ] **Step 2: Define the bundle shape**

```ts
export interface ActiveContextBundle {
  contextId: string
  tenantId: string
  principal: PrincipalContext
  projection: ProjectionContext
  selection: SelectionContext
  entityContext: EntityContext
  entity360: Entity360Projection | null
  formation: Entity360FormationAssessment
  knowledge: KnowledgeContext
  memory: MemoryScopes
  evidence: EvidenceContext
  capabilities: EffectiveCapability[]
  policy: PolicySnapshot
  freshness: FreshnessSummary
  uncertainty: UncertaintySummary
  returnState: ReturnState
  expiresAt: string
}
```

- [ ] **Step 3: Route all context fetches through Gateway**

The browser sends one bounded request. Gateway derives tenant, principal, role, and permissions from the One Access session and forwards only the authorized request to `services/context-fetch`.

- [ ] **Step 4: Enforce Entity 360 response semantics**

For `not_formed`, `forming`, or `partial`, return `entity360: null` plus the formation assessment and available entity context. For `degraded`, return the last formed projection only with explicit degraded/freshness metadata and policy permission.

- [ ] **Step 5: Run focused verification**

```bash
pnpm exec vitest run services/context-fetch/src/context-fetch.test.ts
pnpm --filter @integratewise/gateway test
pnpm --filter @integratewise/context-fetch typecheck
pnpm --filter @integratewise/gateway typecheck
```

- [ ] **Step 6: Commit**

```bash
git add packages/context-contracts services/context-fetch services/gateway
git commit -m "feat(context): return bounded honest active context bundles"
```

---

### Task 6: Make Projection Engine compose hostname × role × department × industry × work context

**Files:**
- Create: `packages/workbench-config/src/hosts.ts`
- Create: `packages/workbench-config/src/navigation.ts`
- Create: `packages/workbench-config/src/projection-profile.ts`
- Modify: `packages/workbench-config/src/types.ts`
- Modify: `packages/workbench-config/src/index.ts`
- Create: `packages/projection-engine/src/resolvers/projection-profile-resolver.ts`
- Create: `packages/projection-engine/src/resolvers/projection-profile-resolver.test.ts`
- Modify: `packages/projection-engine/src/types.ts`
- Modify: `packages/projection-engine/src/projection-engine.ts`
- Modify: `services/gateway/src/projections.ts`

**Interfaces:**
- Consumes: authoritative hostname, session principal, tenant, role, department, industry, active entity/work, policy, permissions, entitlements, and effective capabilities.
- Produces: `ResolvedProjectionProfile` and a server-composed `SharedWorkbench`.

- [ ] **Step 1: Write host-resolution tests for all 21 named hosts**

Assert three shared owners and 18 operational projection IDs. Assert that an unknown hostname returns `unconfigured` and never Founder.

- [ ] **Step 2: Expand `ProjectionRequest`**

```ts
export interface ProjectionRequest {
  tenantId: string
  workspaceId: string
  principalId: string
  hostname: string
  roleIds: string[]
  departmentIds: string[]
  industryId: string | null
  activeEntityId: string | null
  activeWorkId: string | null
  policySnapshotId: string
  requestedViewPath: string
}
```

- [ ] **Step 3: Resolve projection profile server-side**

The resolver must return visible Common items, permitted Work views, Platform links, field visibility, context limits, capabilities, skills, agents, workflows, pipelines, and interaction policy.

- [ ] **Step 4: Remove client-created composition**

The browser may render the returned contract but cannot build a workbench from static demo profiles, in-memory providers, or untrusted tenant/role parameters.

- [ ] **Step 5: Run tests**

```bash
pnpm exec vitest run packages/projection-engine/src/resolvers/projection-profile-resolver.test.ts
pnpm --filter @integratewise/workbench-config typecheck
pnpm --filter @integratewise/projection-engine test
pnpm --filter @integratewise/projection-engine typecheck
pnpm --filter @integratewise/gateway test
```

- [ ] **Step 6: Commit**

```bash
git add packages/workbench-config packages/projection-engine services/gateway
git commit -m "feat(projection): resolve adaptive workbench profiles"
```

---

### Task 7: Implement the real domain-view runtime and contextual interaction grammar

**Files:**
- Create: `apps/web/components/projections/domain-view-shell.tsx`
- Modify: `apps/web/components/projections/domain-view-shell.test.tsx`
- Create: `apps/web/components/context-actions/context-action-slot.tsx`
- Create: `apps/web/components/context-actions/context-action-slot.test.tsx`
- Create: `apps/web/components/context-actions/proposal-approval-card.tsx`
- Create: `apps/web/components/projections/entity-context-panel.tsx`
- Modify: `apps/web/app/(workspace)/[...view]/page.tsx`
- Modify: `apps/web/components/projections/projection-shell.tsx`
- Modify: `apps/web/components/projections/projection-twin-pane.tsx`
- Modify or retire: `apps/web/components/views/command-center-view.tsx`
- Modify or retire: `apps/web/components/workspace/ooda-buttons.tsx`
- Modify or retire: `apps/web/components/workbench/ooda-buttons.tsx`
- Modify: `apps/web/package.json`

**Interfaces:**
- Consumes: `ResolvedDomainView`, `ActiveContextBundle`, contextual capability decisions, and current selection.
- Produces: real view/canvas/execution surfaces with local contextual actions and honest loading/empty/partial/stale/degraded/forbidden/error states.

- [ ] **Step 1: Extend the existing failing `DomainViewShell` test**

Assert that the route renders a donor adapter, not a metadata card; no sticky/global four-button group exists; each selected section/record exposes a contextual action slot.

- [ ] **Step 2: Define contextual action visibility**

```ts
export interface ContextActionDecision {
  askTwin: "available" | "hidden" | "disabled"
  assignTwin: "available" | "hidden" | "disabled"
  storeInSpine: "available" | "hidden" | "already_canonical" | "disabled"
  approve: "available" | "hidden" | "disabled"
  proposalId?: string
  reasons: string[]
}
```

Rules:

- `Ask Twin`: available when a permitted context bundle can be assembled.
- `Assign Twin`: available when a concrete objective and permitted capability set exist.
- `Store in Spine`: available for external/manual/AI candidates with evidence; hidden or marked already canonical for canonical records.
- `Approve`: available only when `proposalId` refers to a pending governed action for which the actor has authority.

- [ ] **Step 3: Replace the metadata catch-all route**

Server-resolve the view contract through Gateway, render `DomainViewShell`, and pass only the authorized projection payload to client adapters.

- [ ] **Step 4: Remove persistent/global Twin assumptions**

Twin opens from the current section, record, selection, signal, or canvas block. Closing it returns focus to the invoking control. The panel must display provenance, freshness, uncertainty, evidence, capability route, risk, and approval state.

- [ ] **Step 5: Run UI tests and typecheck**

Set `apps/web/package.json` name to `@integratewise/web` so the existing root `dev` script and package filters resolve the intended application.

```bash
pnpm --dir apps/web test -- components/projections/domain-view-shell.test.tsx
pnpm --dir apps/web test -- components/context-actions/context-action-slot.test.tsx
pnpm --dir apps/web typecheck
```

- [ ] **Step 6: Commit**

```bash
git add apps/web/app apps/web/components apps/web/package.json
git commit -m "feat(web): render contextual domain views and Twin actions"
```

---

### Task 8: Normalize and migrate donor views instead of recreating domain UIs

**Files:**
- Create: `docs/architecture/DONOR_MIGRATION_REGISTER.md`
- Create: `apps/web/lib/projection-registry/view-bindings.ts`
- Create: `apps/web/components/domain-views/<projection>/<view>-adapter.tsx`
- Modify: `apps/web/lib/projection-registry/work/*.ts`
- Test: `apps/web/lib/projection-registry/donor-runtime.test.tsx`

**Interfaces:**
- Consumes: donor view inventory and UI components, normalized `ResolvedDomainView`, typed projection data, contextual action slots.
- Produces: one runtime adapter per accepted donor view with no donor auth, shell, navigation, direct database client, or provider mutation path.

- [ ] **Step 1: Create the Keep / Merge / Adapt / Retire register**

Each row must include domain host, canonical view ID, donor repository, donor commit, donor source path, decision, receiving adapter, entity/object kinds, read query, commands, capabilities, canvas blocks, contextual actions, and acceptance test.

- [ ] **Step 2: Use the canonical donor routing**

| Projection | Primary donor source |
|---|---|
| Founder | `iw-spine-network-mcp/components/l1/bizops/views` leadership/founder/cockpit views |
| Sales | `iw-spine-network-mcp/components/l1/salesops` plus Leads |
| CS / Account Success | `iw-spine-network-mcp/components/l1/account-success` plus Service |
| Marketing / Campaigns | `iw-spine-network-mcp/components/l1/marketing` |
| Finance | `iw-spine-network-mcp/components/l1/finance` |
| Operations / Ops | `iw-spine-network-mcp/components/l1/bizops` plus IT Admin |
| Product / Engineering | `iw-spine-network-mcp/components/l1/product-engineering` |
| RevOps | `iw-spine-network-mcp/components/l1/revops` |
| Support | `iw-spine-network-mcp/components/l1/service` |
| Knowledge Management | BizOps knowledge views plus Book of Projects |
| Book of Records | `org-mem.bookofprojects-integratewise/src` |
| Business Intelligence | `NirmalPrinceJ/Business_Intelligence`, pinned to a reviewed donor commit during implementation |
| Technical Account Success | reviewed technical-account-success donor plus Account Success technical views |
| Brandstore | reviewed branding donor |

- [ ] **Step 3: Port one vertical slice first**

Start with Sales Pipeline because it exercises table/board, account/opportunity relationships, signals, forecast, contextual Twin, capability resolution, proposals, and reconciliation. The adapter must receive typed props and emit commands; it cannot fetch from a donor API.

- [ ] **Step 4: Expand projection by projection**

Each accepted adapter requires view rendering, empty/partial/degraded states, keyboard navigation, contextual actions, a real projection query, governed mutations, and a reconciliation receipt test before the next donor view is accepted.

- [ ] **Step 5: Prove all registered views have runtime bindings**

```ts
for (const view of completeManifest.views) {
  expect(runtimeBindings.has(view.id)).toBe(true)
  expect(runtimeBindings.get(view.id)?.donorCommit).toMatch(/^[0-9a-f]{40}$/)
}
```

- [ ] **Step 6: Commit each projection independently**

Use commit messages such as `feat(web-sales): adapt donor pipeline views to Spine projection runtime`. Do not combine all 18 projections into one review unit.

---

### Task 9: Turn Skills, Agents, Workflows, Pipelines, and mappings into executable view bindings

**Files:**
- Create: `packages/operational-bindings/package.json`
- Create: `packages/operational-bindings/index.ts`
- Create: `packages/operational-bindings/src/skill.ts`
- Create: `packages/operational-bindings/src/agent.ts`
- Create: `packages/operational-bindings/src/workflow.ts`
- Create: `packages/operational-bindings/src/pipeline.ts`
- Create: `packages/operational-bindings/src/view-binding.ts`
- Create: `packages/operational-bindings/src/view-binding.test.ts`
- Modify: `apps/web/lib/projection-registry/types.ts`
- Modify: `apps/web/lib/projection-registry/work/*.ts`
- Modify: `apps/web/components/projections/domain-view-shell.tsx`
- Modify: `services/agent-registry/src/index.ts`
- Modify: `services/workflow/src/index.ts`

**Interfaces:**
- Consumes: projection/view ID, active context schema, canonical capabilities, agent/skill/workflow/pipeline descriptors, frontend/backend field mappings, policy, and owning runtime routes.
- Produces: `OperationalViewBinding` whose members can be discovered, invoked, governed, observed, and reconciled.

- [ ] **Step 1: Write failing binding-completeness tests**

Reject a manifest badge without a versioned descriptor, input/output schema, runtime route, policy, status contract, and receipt mapping.

```ts
expect(() => compileViewBinding({ skills: [{ id: "forecast" }] })).toThrow(/runtime route/i)
expect(binding.pipeline.stages.every((stage) => stage.inputSchemaRef && stage.outputSchemaRef)).toBe(true)
expect(binding.frontendBackendMappings.every((mapping) => mapping.spineField && mapping.provenanceRule)).toBe(true)
```

- [ ] **Step 2: Define the executable binding contract**

Set the new package name to `@integratewise/operational-bindings` and give it `test` and `typecheck` scripts.

```ts
export interface OperationalViewBinding {
  projectionId: string
  viewId: string
  version: string
  skills: SkillBinding[]
  agents: AgentBinding[]
  workflows: WorkflowBinding[]
  pipelines: PipelineBinding[]
  capabilities: CapabilityBinding[]
  frontendBackendMappings: FieldMapping[]
  contextSchemaRef: string
  policyRef: string
  receiptSchemaRef: string
}
```

- [ ] **Step 3: Compile bindings through Projection Engine**

Only bindings permitted by the resolved projection profile, active context, capability graph, and policy snapshot reach the Workbench. Unavailable routes must render unavailable/degraded state with a reason; they cannot appear as runnable controls.

- [ ] **Step 4: Bind Agent and Workflow runtimes**

Agent invocation creates a persisted objective/work item. Workflow invocation creates a versioned run. Both publish status and evidence, use canonical capabilities through Governance, and return receipts through reconciliation.

- [ ] **Step 5: Bind pipelines and frontend/backend mappings**

Each view declares how provider fields normalize to Spine fields, how Spine fields project to UI, which source owns each field, how conflicts are resolved, and which command owns write-back. Mapping changes are versioned and auditable.

- [ ] **Step 6: Replace manifest badges in the UI**

`DomainViewShell` renders Skills, Agents, Workflows, and Pipelines as contextual, stateful bindings with input, run status, evidence, approval state, execution receipt, and history.

- [ ] **Step 7: Run verification**

```bash
pnpm --filter @integratewise/operational-bindings test
pnpm --filter @integratewise/agent-registry typecheck
pnpm --dir services/workflow test
pnpm --dir apps/web test
pnpm --dir apps/web typecheck
```

- [ ] **Step 8: Commit**

```bash
git add packages/operational-bindings apps/web services/agent-registry services/workflow
git commit -m "feat(workbench): bind skills agents workflows and pipelines"
```

---

### Task 10: Implement One Access host federation and canonical tool capabilities

**Files:**
- Modify: `packages/host-platform-connector/src/types/index.ts`
- Modify: `packages/host-platform-connector/src/services/cascade-discovery.ts`
- Modify: `packages/host-platform-connector/src/platforms/chatgpt.ts`
- Modify: `packages/host-platform-connector/src/platforms/claude.ts`
- Replace: `packages/host-platform-connector/placeholder.test.ts`
- Modify: `apps/one-access/src/app/api/v1/discovery/route.ts`
- Modify: `apps/one-access/src/app/api/v1/capabilities/route.ts`
- Modify: `apps/one-access/src/app/api/v1/tool-capabilities/route.ts`
- Modify: `services/gateway/src/connected-ecosystem.ts`
- Modify: `services/gateway/src/internal/capability-execution.ts`

**Interfaces:**
- Consumes: authenticated host publication containing descriptors and opaque connection references.
- Produces: tenant-wide normalized capability graph with one canonical capability and one or more governed execution routes.

- [ ] **Step 1: Replace the placeholder test with host-boundary tests**

Assert descriptor publication, secret rejection, equivalent-capability reconciliation, route ownership, revocation, health/freshness, and cross-host delegation.

- [ ] **Step 2: Define the four separate concepts**

```ts
type CapabilityId = `${string}.${string}.${string}`

interface ToolCapability { id: CapabilityId; inputSchemaRef: string; outputSchemaRef: string; risk: string }
interface ToolRoute { id: string; capabilityId: CapabilityId; owningHostId: string; opaqueConnectionRef: string }
interface Integration { id: string; hostId: string; provider: string; status: string }
interface ActionReceipt { actionId: string; capabilityId: CapabilityId; routeId: string; providerReceipt: unknown }
```

- [ ] **Step 3: Enforce secret locality**

Publication schemas must reject tokens, refresh tokens, client secrets, passwords, raw cookies, and reusable credentials. Invocation is delegated to the route owner.

- [ ] **Step 4: Replace static One Access API matrices**

Routes must read the tenant capability graph and session authority, not hardcoded sample arrays.

- [ ] **Step 5: Run tests**

```bash
pnpm --filter @integratewise/host-platform-connector test
pnpm --filter @integratewise/one-access typecheck
pnpm --filter @integratewise/gateway test
```

- [ ] **Step 6: Commit**

```bash
git add packages/host-platform-connector apps/one-access services/gateway
git commit -m "feat(one-access): federate host-owned capability routes"
```

---

### Task 11: Share Common and Platform navigation without duplicating platform ownership

**Files:**
- Modify: `packages/workbench-config/src/navigation.ts`
- Modify: `apps/web/lib/ia-navigation.ts`
- Modify: `apps/web/components/shell/ia-sidebar.tsx`
- Modify: `apps/platform/components/shell/sidebar.tsx`
- Modify: `apps/platform/components/shell/app-shell.tsx`
- Create: `packages/workbench-config/src/navigation.test.ts`

**Interfaces:**
- Consumes: host owner, projection profile, permissions, and entitlements.
- Produces: one shared Common navigation contract, projection Work navigation, and absolute Platform links.

- [ ] **Step 1: Write navigation contract tests**

Assert that Common items are identical across all 18 operational hosts, Work items differ by resolved projection, and Platform items point to `https://platform.spineworkspace.com/...` when the control plane owns the route.

- [ ] **Step 2: Move navigation data into `@integratewise/workbench-config`**

Both `apps/web` and `apps/platform` consume the same labels, permission keys, route ownership, and accessibility metadata.

- [ ] **Step 3: Preserve the canonical Common inventory**

Home, My Work, Inbox, Tasks, My Queue, Approvals, Notifications, Recent Work, Favorites, Communications, Activity Feed, Email, Calendar, Meetings, Chat, Calls, Documents Shared, Personal, Notes, Knowledge Base, Brainstorming Sessions, and Activity.

- [ ] **Step 4: Preserve the canonical Platform inventory**

Integration Manager, Connector Marketplace, Activation Hub, Capability Manager, MCP Pool, AI Models, Knowledge, Memory & Continuity, Automation, Pipelines, Governance, Observability, Organizations, Users, Roles, Permissions, Audit, Billing, Deployments, API Keys, Security, Admin, and Paywall.

- [ ] **Step 5: Run tests and accessibility checks**

```bash
pnpm exec vitest run packages/workbench-config/src/navigation.test.ts
pnpm --dir apps/web test
pnpm --dir apps/web typecheck
pnpm --filter @integratewise/platform typecheck
```

- [ ] **Step 6: Commit**

```bash
git add packages/workbench-config apps/web apps/platform
git commit -m "feat(shell): share Common and Platform navigation contracts"
```

---

### Task 12: Complete governed proposal, execution, and reconciliation flow

**Files:**
- Modify: `packages/contracts/src/commands/index.ts`
- Modify: `packages/core/governance-engine/types.ts`
- Modify: `packages/core/governance-engine/engine.ts`
- Modify: `packages/core/execution-orchestrator/orchestrator.ts`
- Modify: `services/intelligence/src/govern/proposal.ts`
- Modify: `services/gateway/src/hitl-orchestrator.ts`
- Modify: `services/gateway/src/internal/capability-execution.ts`
- Create: `services/gateway/src/reconciliation.ts`
- Test: corresponding `*.test.ts` files

**Interfaces:**
- Consumes: contextual objective or candidate change, evidence, canonical capability, selected route, actor authority, policy snapshot, and idempotency key.
- Produces: proposal → governance decision → execution plan → provider receipt → reconciliation event → updated Spine projection.

- [ ] **Step 1: Write the end-to-end contract test**

Test a Sales opportunity update proposed by Twin, approval-required policy, authorized approval, route execution, provider acknowledgement, reconciliation, idempotent replay, and refreshed projection.

- [ ] **Step 2: Require evidence and policy snapshots**

Every proposal includes source entity IDs, evidence references, field-level changes, confidence, uncertainty, capability ID, route candidates, risk, policy snapshot, and expiry.

- [ ] **Step 3: Keep approval separate from acceptance**

Accepting a Twin draft creates or updates a proposal. It does not equal authorization. Only a governance decision with the correct actor and scope can authorize execution.

- [ ] **Step 4: Reconcile provider outcomes**

Provider success, rejection, timeout, partial success, and later webhook/CDC confirmation produce immutable receipts and projection invalidation events.

- [ ] **Step 5: Run verification**

```bash
pnpm exec vitest run packages/core/governance-engine services/intelligence/src/govern/proposal.test.ts
pnpm exec vitest run packages/core/execution-orchestrator services/gateway/src/hitl-orchestrator.test.ts
pnpm --filter @integratewise/gateway test
pnpm run verify:continuity
```

- [ ] **Step 6: Commit**

```bash
git add packages/contracts packages/core services/intelligence services/gateway
git commit -m "feat(execution): reconcile governed capability actions into Spine"
```

---

### Task 13: Consolidate schema and migration authority

**Files:**
- Create: `migrations/MIGRATION_AUTHORITY.md`
- Create: `migrations/manifest.json`
- Modify: `services/context-fetch/migrations/0001_tenant_linked_views.sql`
- Modify: `services/pipeline/migrations/0003_entity_spine.sql`
- Modify: `services/pipeline/migrations/0010_canonical_spine.sql`
- Create: `scripts/verify-migration-manifest.mjs`
- Create: `scripts/verify-migration-manifest.test.mjs`

**Interfaces:**
- Consumes: approved canonical schema contracts from Tasks 3–5.
- Produces: one ordered migration manifest per datastore; archival SQL remains non-executable reference material.

- [ ] **Step 1: Write a failing manifest verifier**

It must reject duplicate migration IDs, duplicate object ownership, unscoped tenant tables, conflicting entity tables, Entity 360 views without formation state, and demo seeds in production lanes.

- [ ] **Step 2: Declare datastore ownership**

The manifest records authoritative store, migration order, owned tables, tenant-isolation strategy, retention, backup, compatibility, and rollback posture for each service.

- [ ] **Step 3: Keep the role-package SQL archive outside the executable lane**

The 257 SQL files are evidence and migration candidates only. No bulk copy or alphabetical execution is allowed.

- [ ] **Step 4: Replace materialized day-one Entity 360 assumptions**

Persist canonical entity/relationship/evidence state and formation assessments. Entity 360 remains a projection assembled after policy evaluation.

- [ ] **Step 5: Run migration verification against clean D1/PostgreSQL test stores**

```bash
node --test scripts/verify-migration-manifest.test.mjs
node scripts/verify-migration-manifest.mjs
pnpm exec vitest run services/context-fetch/src/context-fetch.test.ts
pnpm --filter @integratewise/pipeline test
```

- [ ] **Step 6: Commit**

```bash
git add migrations services/context-fetch/migrations services/pipeline/migrations scripts
git commit -m "chore(data): establish canonical migration authority"
```

---

### Task 14: Add cross-host, cross-projection, and no-fake-360 acceptance gates

**Files:**
- Create: `tests/e2e/host-ownership.spec.ts`
- Create: `tests/e2e/projection-identity.spec.ts`
- Create: `tests/e2e/contextual-actions.spec.ts`
- Create: `tests/e2e/entity360-formation.spec.ts`
- Create: `tests/e2e/donor-view-runtime.spec.ts`
- Create: `tests/e2e/governed-execution.spec.ts`
- Modify: `playwright.config.ts`
- Modify: `scripts/verify-continuity-proofs.mjs`

**Interfaces:**
- Consumes: deployed test environment with seeded canonical entities, relationships, evidence, policies, and fake provider routes.
- Produces: release-blocking proof for the total end state.

- [ ] **Step 1: Verify host ownership and TLS**

Assert correct app identity for `www`, `auth`, `platform`, all 18 operational hosts, and an unknown host. HTTP 200 alone is insufficient; verify page landmarks and active projection ID.

- [ ] **Step 2: Verify one session and projection isolation**

Sign in once, navigate across permitted operational subdomains and Platform, and assert tenant, principal, role, permissions, and host projection remain authoritative.

- [ ] **Step 3: Verify Entity 360 lifecycle states**

Seed anchor-only, forming, partial, formed, and degraded graphs. Assert the UI never labels the first three as a formed 360 and always shows missing/uncertain/stale information.

- [ ] **Step 4: Verify contextual actions**

Assert action slots exist on section, row/card, selection, and canvas-block contexts. Assert `Approve` is absent without a pending proposal and present only with matching actor authority.

- [ ] **Step 5: Verify donor runtime coverage**

For every registered view, load the real adapter and assert no metadata-only card, sample-only dashboard, donor auth, direct database client, or unresolved donor binding remains.

- [ ] **Step 6: Verify the complete write loop**

Run proposal → approval → execution → provider receipt → reconciliation → refreshed projection. Assert no direct browser-to-provider or browser-to-database call occurs.

- [ ] **Step 7: Run the release gate**

```bash
pnpm run typecheck
pnpm run lint
pnpm run test
pnpm run build
pnpm run verify:total-end-state
pnpm run verify:continuity
pnpm run test:e2e
```

- [ ] **Step 8: Commit**

```bash
git add tests playwright.config.ts scripts/verify-continuity-proofs.mjs
git commit -m "test: gate the IntegrateWise total end state"
```

---

## Delivery sequence and review gates

1. **Contract gate:** Tasks 1–4. No donor migration begins until the canonical object and Entity 360 rules pass.
2. **Composition gate:** Tasks 5–7. One bounded context path and one real domain-view runtime must work before broad UI porting.
3. **Vertical-slice gate:** Task 8 begins with Sales Pipeline and proves read, context, action, approval, execution, and reconciliation.
4. **Operational-binding gate:** Task 9 proves that Skills, Agents, Workflows, Pipelines, mappings, and capabilities execute rather than render as labels.
5. **Continuity gate:** Tasks 10–12 prove host federation and governed cross-host capability execution.
6. **Data authority gate:** Task 13 prevents the archive from becoming an accidental migration sequence.
7. **Release gate:** Task 14 must pass across all 21 named hosts and all registered views.

## Definition of done

- `www` is public marketing, `auth` is One Access, `platform` is the control plane, and each of the 18 operational hosts resolves its own projection.
- One Access supplies authoritative tenant/principal/session context across permitted hosts.
- The host ecosystem is connected/discovered once; equivalent capabilities are normalized and routes remain owned by their credential boundary.
- Day-one canonical entities exist without implying Entity 360.
- Entity 360 forms only from multiple resolved entities and sufficient evidence, and every maturity/uncertainty state is visible.
- Common navigation is identical across operational hosts; Work is adaptive; Platform remains shared.
- Every registered donor view has a real runtime adapter and typed projection binding.
- Contextual action slots exist at section/object/selection/block level; approval never appears without a real proposal.
- Skills, agents, workflows, pipelines, capabilities, mappings, and Twin context are executable bindings rather than manifest badges.
- All reads and writes obey the canonical boundaries and produce provenance, audit, receipts, and reconciliation.
- Typecheck, lint, unit tests, builds, continuity proofs, and end-to-end tests pass without skipped architectural gates.
- No push, merge, deployment, DNS change, or production mutation occurs until separately authorized.
