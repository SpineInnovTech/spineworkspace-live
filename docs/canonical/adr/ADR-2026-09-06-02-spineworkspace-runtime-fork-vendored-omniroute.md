# ADR-2026-09-06-02 — SpineWorkspace Runtime: vendored OmniRoute fork

**Status:** ACCEPTED — 2026-09-06
**Supersedes:** ADR-2026-09-06-01 (OmniRoute runtime containment)

## Context

ADR-01 accepted _containment_: keep `iw-mcp` as the public product surface and treat upstream
OmniRoute as an internal, replaceable dependency. It deferred forking as "a platform investment,
not a migration," and listed the preconditions that would make a single-runtime architecture sound:
IW-owned fork and release process, a native MCP registration contract, multi-tenancy with isolation
and scoped authorization, public-vs-admin tool separation, audit/approval/observability, and
committed security maintenance.

The founder has now committed to those preconditions. The decision is to **build and own** the
runtime rather than either (a) depend on upstream for the product contract, or (b) maintain two
parallel surfaces indefinitely. The objection in ADR-01 was ownership, not consolidation; vendoring
resolves it.

Verified facilities that make this tractable (OmniRoute v3.8.49, MIT):
`omniroute config contexts` (server profiles: add/use/list/show/remove/rename/export/import) and
`omniroute sync push|pull|diff|bundle|import|tokens|status|resolve` (config sync between
instances, with conflict resolution). These are the native substrate for the dual-deployment
requirement below.

## Decision

**SpineWorkspace vendors OmniRoute as an owned, extensible AI execution runtime — the SpineWorkspace
Runtime. It provides one curated MCP and A2A surface at `mcp.spineworkspace.com`. SpineWorkspace
capabilities — Spine tools, agents, skills, workflows, cognitive-stack adapters and governance
adapters — run inside that owned runtime. The SpineWorkspace Spine remains outside the runtime as
the canonical, multi-tenant business-context, continuity, policy and durable-governance system.**

```
mcp.spineworkspace.com
        │
        ▼
SpineWorkspace Runtime (owned OmniRoute fork)
   ├── Model routing / providers        ├── SpineWorkspace skills
   ├── MCP gateway and registry        ├── SpineWorkspace workflows
   ├── A2A agent gateway               ├── iw_spine_tools_mcp
   ├── SpineWorkspace agents            ├── Cognitive-stack adapters
   ├── Tenant-aware policy and audit   └── Spine client
        │
        ▼
Canonical SpineWorkspace Spine
```

Boundary: **runtime, composition, interaction, execution** inside the fork;
**business truth, continuity, governance, durable memory** in the Spine.

Clarification: this moves _capabilities and runtime hosting_ into the fork. It does **not** move
canonical Spine data, organizational truth, customer identity, permissions, decision records, or
governance authority out of the Spine.

## Two deployment types (required)

The runtime ships in exactly two postures, sharing one bundle and kept aligned by a running sync.

### Type 1 — Mac local (developer / Customer Zero)

```
localhost:20128  →  SpineWorkspace Runtime (context: local)  →  Spine APIs
```

Local persistent config, a development tenant, full `iw_*` tool family, no public exposure.
Loss of strict production tenancy is acceptable here; loss of tenant _propagation_ is not.

### Type 2 — Cloud (production)

```
mcp.spineworkspace.com  →  Cloudflare Tunnel  →  SpineWorkspace Runtime (context: prod)  →  Spine APIs
```

Tenant-aware production persistence, secrets management, backups, observability, health checks and
rollback. Replaces the upstream single-instance/local-SQLite assumption.

### Running profile sync

| Layer                                                    | Mechanism                                                                                                                                       | Direction                        |
| -------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Runtime config (providers, routing, combos, compression) | `omniroute config contexts` profiles + `omniroute sync push/pull/diff/resolve`, `bundle`/`import` for portable transfer, `sync tokens` for auth | local ↔ cloud, conflict-resolved |
| IW capability bundle (tools, agents, skills, workflows)  | versioned package in the fork; one artifact deployed to both postures                                                                           | fork → both                      |
| Desk/global registries                                   | `spine-desk/config` + continuity engine; per-machine overrides via the existing `mcp-global.local.json` pattern                                 | global → per-machine             |
| Desk state                                               | existing HMAC webhook sync + `com.spineworkspace.spine-sync` poller                                                                              | both ways                        |
| **Secrets**                                              | **never synced** — `${VAR}` refs only; values in Keychain / `~/.iw-env.sh` per machine, production secret manager in cloud                      | per-environment                  |

Rule: profiles and capability bundles sync; **credentials and tenant data do not**.

## What moves into the fork

| Existing capability           | New home                          | Becomes usable as                                               |
| ----------------------------- | --------------------------------- | --------------------------------------------------------------- |
| `iw_spine_tools_mcp` wrappers | native MCP tool registry          | first-class typed tools under `iw_*`                            |
| Continuity assembler          | runtime plugin calling Spine APIs | `iw_get_continuity_bundle`                                      |
| Context retrieval             | Spine context plugin              | scoped retrieval + context assembly                             |
| Entity/business-context logic | entity + relationship plugin      | entity 360, resolution, relationships, account activity         |
| Memory promotion / KB ops     | governed Spine-memory plugin      | direct writes converted to propose→approve→execute              |
| Hermes / domain agents        | A2A agent registry                | agent cards invoked via runtime orchestrator                    |
| IW skills                     | skill packages                    | runtime-native, calling back to Spine for authoritative context |
| Workflows                     | orchestrator workflow registry    | resumable, with policy + audit hooks                            |
| Cognitive stack               | context/cognition adapters        | interpretation in runtime, validated outputs persisted to Spine |
| Model/provider config         | native OmniRoute facilities       | reused, never duplicated                                        |

## What stays in the Spine

Canonical organization / workspace / project / account / person / relationship records; durable
business context and curated memory; decision records and rationale; work items, commitments,
owners, statuses, reconciled outcomes; approval records and governed action state; customer
tenancy, authorization facts, retention policy, data classification; connector provenance,
ingestion lineage, freshness, source-of-truth ranking; the durable audit ledger for high-risk
actions.

```
Runtime memory / context relay / compression → fast, derived, task-local, expires or revalidates
Spine context                                → canonical, tenant-scoped, sourced, governed, durable
```

## Fork and upstream policy

```
origin   → SpineWorkspace-owned fork (e.g. github.com/spineworkspace/iw-runtime)
upstream → diegosouzapw/OmniRoute   (MIT)
```

Pin an upstream release baseline. Isolate IW changes in extension packages. Keep a patch/change log
for any modified core area. Regularly merge or backport security and compatibility fixes. Do not
edit generic router code except where required for the integration contract, multi-tenancy, or the
security boundary.

## Missing primitives to build before public exposure

Package layout: `iw-runtime-core`, `iw-mcp-registry`, `iw-a2a-registry`, `iw-spine-client`,
`iw-context-assembly`, `iw-policy-engine`, `iw-audit`, `iw-tenant-context`, `iw-governed-actions`,
`iw-cognitive-stack`, `iw-integrations`.

1. **Native MCP tool registration** — load tool manifests / module registrations from the IW bundle,
   not only compile-time OmniRoute tools. (Upstream lacks this; it is the core gap.)
2. **Tenant propagation** — authenticated tenant/workspace/principal on every request, propagated
   into MCP calls, A2A tasks, model runs, workflow state and Spine API calls.
3. **Scoped authorization** — distinct categories: customer business-context reads;
   customer-approved writes; internal runtime administration; model/provider configuration;
   development/debug.
4. **Public/admin surface separation** — infrastructure controls (`omniroute_cache_flush`, budget
   controls, route switching) must never appear in the customer-facing catalog.
5. **Spine-native audit and governance hooks** — every read attributable; every mutation
   policy-evaluated, proposal/approval aware, idempotent, outcome-recorded.
6. **Durable deployment posture** — tenant-aware production persistence, secrets management,
   backups, observability, job isolation, safe rollout.

## One endpoint, two catalogs

Unify the **endpoint**, not the authorization domain. Client identity and scopes determine the
visible catalog.

```
Customer-facing:  iw_context_*  iw_continuity_*  iw_entity_*  iw_work_*  iw_memory_*
                  iw_governance_*  iw_reconciliation_*  iw_cognition_*  iw_agent_*
Internal-only:    runtime_admin_*  provider_admin_*  routing_admin_*  cache_admin_*  diagnostics_*
```

A customer context agent must never discover or invoke runtime administration actions.

## Implementation order

**P0 — make the runtime real.** Create the fork; add the extension mechanism for internal MCP
tools; run locally with persistent config and a dev tenant; add Spine auth + tenant-context
propagation; register the first `iw_*` family; expose via a **non-production** tunnel/domain first;
confirm MCP init, tool discovery, authorization-failure behaviour and request tracing.

**P0 — ship the continuity workflow.** `iw_get_continuity_bundle`, `iw_search_context`,
`iw_resolve_entity`, `iw_get_entity_360`, `iw_get_active_work`, `iw_get_relationships`.
Extend the existing `assembleContinuity()` / `ContinuityBundle` in
`services/continuity/src/continuity-assembler.ts` — do not rebuild, and do not treat session-memory
containers as organizational continuity. Bundle contract: `tenant_id`, `workspace_id`,
`current_state`, `what_changed`, `decisions`, `unresolved_items`, `active_work`, `pending_actions`,
`relevant_relationships`, `constraints_and_policies`, `recommended_next_context`, `sources`,
`provenance`, `as_of`. This is the first release that demonstrates why SpineWorkspace exists.

**P1 — govern writes.** `iw_propose_action`, `iw_request_approval`, `iw_execute_approved_action`,
`iw_record_decision`, `iw_record_outcome`, `iw_verify_outcome`. No memory or KB write may bypass
policy, approvals, identity, tenant boundaries or audit.

**P1 — move agents and workflows,** in order: Hermes/primary orchestrator → context-curator /
continuity agent → repository-intelligence → governance and approval → account-success / RevOps →
domain-specific. Each declares capabilities, tenant-aware task context, read/write scopes, tool
allowlist, context budget and retrieval strategy, trace/eval hooks, and an approval escalation path.

**P2 — retire duplicated plumbing** once workloads are proven through the fork: the standalone MCP
pool; duplicate provider-routing and provider-registry code; duplicated session/context-relay
infrastructure where the runtime provides the equivalent concern (notably the session/event store
in `services/continuity/src/types.ts`). Business continuity, business context, governance,
reconciliation and canonical memory stay in the Spine.

## Definition of usable

Not complete when components compile or render. Complete when all pass:

| Area                | Acceptance condition                                                                                      |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| Local runtime       | a developer starts the owned runtime locally and an MCP client connects                                   |
| Tool discovery      | client discovers authorized `iw_*` tools and does **not** discover admin tools                            |
| Context             | a scoped request returns a sourced, tenant-correct continuity bundle                                      |
| Entity intelligence | resolution and entity-360 return current relationships and work context                                   |
| Agents              | an A2A task delegates to an IW agent and returns traceable artifacts                                      |
| Model routing       | runtime uses OmniRoute provider routing with no duplicate IW routing logic                                |
| Governance          | a write transitions propose → approval → execution → verification                                         |
| Security            | cross-tenant calls fail; token/scope checks enforced; admin tools externally inaccessible                 |
| Audit               | every action carries principal, tenant, correlation ID, model/agent/tool trace, input provenance, outcome |
| Deployment          | `mcp.spineworkspace.com` reaches the owned runtime via Cloudflare with health checks and rollback           |
| Reliability         | restart/retry preserves durable workflow/action state in the Spine, not local runtime memory              |
| **Dual posture**    | **Mac local and cloud run the same bundle; profile sync converges; secrets never sync**                   |

## Consequences

- ADR-2026-09-06-01 is **superseded**. Containment was correct while the fork was unfunded; it is
  no longer the target. `iw-mcp` becomes the curated customer catalog _within_ the owned runtime
  rather than a separate gateway.
- `mcp.spineworkspace.com` is repointed **only after** the six primitives exist and the acceptance
  table passes. Until then it continues to terminate at the current IW-owned service, and the fork
  is exposed on a non-production domain.
- Anti-duplication still binds: no second model router, provider registry, generic MCP pool,
  generic agent runtime, or generic memory/routing infrastructure inside SpineWorkspace.
- SpineWorkspace accepts ongoing ownership: fork maintenance, upstream security backports,
  multi-tenancy, and incident response for the runtime.
- Desk doctrine in `iw-spine-memory/STATUS.md` and `artifacts/architecture-canonical.md` still
  records the earlier separation stance and must be reconciled to this ADR.
