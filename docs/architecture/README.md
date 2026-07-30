# IntegrateWise Architecture and Product Documentation

**Status:** Active derived documentation index
**Updated:** 2026-07-30

## Authority

Read these before any other file in this directory:

1. [Architecture Lock](ARCHITECTURE_LOCK.md)
2. [Implementation Contract v1.1](IMPLEMENTATION_CONTRACT_v1.1.md)
3. [Consolidated Product–Platform Contract v1.2](CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md)
4. [Source-Pack Reconciliation](SOURCE_PACK_RECONCILIATION_2026-07-28.md)
5. [Four Buttons](FOUR_BUTTONS.md) and [Twin Behavior](TWIN_BEHAVIOR.md)
6. [Tenant Spine: Fortress, Operational Cache and Flow Model](TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md)
7. [IW-Spine-Network Plugin and MCP Marketplace Contract](IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
8. [Customer Zero to External Product and Marketplace Specification](CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md)
9. [Customer Zero Hosted Plugin Code Brief](CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md)
10. [Browser Frontend and MCP Product Code Brief](BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md)

Files in `source/`, files explicitly marked Historical/Superseded and older
versioned architecture documents are lineage, not current authority.

## Classification of this directory (102 files)

The rule above was never applied to the files themselves, so several documents
whose **names** imply canonical authority were indistinguishable from the real
authority set. This table applies it explicitly. **If a file is not in group A,
it does not govern.**

### A — Authority (governs; the numbered list above)

`ARCHITECTURE_LOCK.md` · `IMPLEMENTATION_CONTRACT_v1.1.md` ·
`CONSOLIDATED_PRODUCT_PLATFORM_CONTRACT_v1.2.md` ·
`SOURCE_PACK_RECONCILIATION_2026-07-28.md` · `FOUR_BUTTONS.md` ·
`TWIN_BEHAVIOR.md` · `TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md` ·
`IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md` ·
`CUSTOMER_ZERO_TO_EXTERNAL_PRODUCT_AND_MARKETPLACE_SPEC.md` ·
`CUSTOMER_ZERO_HOSTED_PLUGIN_CODE_BRIEF.md` ·
`BROWSER_FRONTEND_AND_MCP_PRODUCT_CODE_BRIEF.md` · `PLATFORM_LOCK_v1.0.md` ·
`WORKBENCH_MATRIX.md` · `WORKBENCH_ROLE_CAPABILITY_MAP.md` ·
`CANONICAL_SPINE_SCHEMA_FOUNDATION.md` ·
`FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md` ·
`PLATFORM_PRODUCT_DATA_AND_PROJECTION_REFERENCE.md` ·
`RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md` ·
`PRODUCT_PLATFORM_BOUNDARY_AND_GO_LIVE_STANDARD.md`

### B — Current derived views (orient; never override group A)

Start with the four layered views in [`../README.md`](../README.md)
(`MARKETPLACE` → `PRODUCT` → `PLATFORM` → `LOGICAL_VIEW`), then:

| Doc                                                                                        | Purpose                                       |
| ------------------------------------------------------------------------------------------ | --------------------------------------------- |
| [`ALIGNMENT_DECISIONS_2026-07-29.md`](ALIGNMENT_DECISIONS_2026-07-29.md)                   | Decisions D0–D4 resolving standing confusions |
| [`COMPONENT_WIRING_LEDGER_2026-07-29.md`](COMPONENT_WIRING_LEDGER_2026-07-29.md)           | What is actually wired today, per component   |
| [`BUILT_VS_NEEDED_MAP_2026-07-29.md`](BUILT_VS_NEEDED_MAP_2026-07-29.md)                   | Built vs needed excavation                    |
| [`CAPABILITY_RESOLVER_AND_AGENT_MESH.md`](CAPABILITY_RESOLVER_AND_AGENT_MESH.md)           | Resolver + agent-to-agent design              |
| [`AGENT_LAYER_AND_MODEL_PROVIDER_AGNOSTIC.md`](AGENT_LAYER_AND_MODEL_PROVIDER_AGNOSTIC.md) | Model/provider-agnostic decision              |
| [`FRONTEND_BACKEND_PATH_AND_CLIENT_CONFIG.md`](FRONTEND_BACKEND_PATH_AND_CLIENT_CONFIG.md) | The one frontend↔backend path                 |

### C — Lineage / superseded (read for history only — do NOT implement from these)

These are the documents whose titles claim canonical or end-to-end authority but
are **superseded** by group A. They are kept for lineage:

`CANONICAL_ARCHITECTURE.md` · `CANONICAL_ARCHITECTURE_V4.md` ·
`CANONICAL_PLATFORM_ARCHITECTURE.md` · `CANONICAL_SPINE_CONVERGED.md` ·
`PRODUCT_ARCHITECTURE.md` · `PRODUCT_ARCHITECTURE_V1.md` ·
`PLATFORM_ARCHITECTURE.md` · `END_TO_END_ARCHITECTURE.md` ·
`SINGLE_END_TO_END_MAP.md` · `integratewise-architecture-v2.0.md` ·
`ARCHITECTURE_DOCUMENTATION_PLAN.md` · `MASTER_EXECUTION_PLAN.md` ·
`CODEBASE_ALIGNMENT_SPEC.md` · `FRONTEND_LAYERED_STACK.md` ·
`PLANE_LAYER_CROSS_REFERENCE.md` · `final-e2e-system.md` · `locked-v1.md` ·
`locked-v1.0.1.md` · `one-full-prompt.md` · `suite-00-34.md` ·
`reality-audit.md` · `l1-reality-check.md` · the `v2-*.md` series ·
`DOCUMENTATION_COMPLETION_MANIFEST.md`

> `FRONTEND_LAYERED_STACK.md` and `PLANE_LAYER_CROSS_REFERENCE.md` describe the
> L1/L2/L4/L7 layering as UI structure. That is **superseded**: the Workbench is
> one surface and those labels are internal engineering only.

### D — Supporting references (scoped, non-governing)

Everything else: the `*_CONSTITUTION.md` set, `SPINE_*`, `PROJECTION_*`,
`ENTITY360_V2_MODEL.md`, `APP_CATEGORY_*`, `CAPABILITY_FABRIC.md`,
`ONBOARDING_FLOW.md`, `DETAILED_USER_FLOWS_AND_SYSTEM_PATHS.md`,
`USER_SYSTEM_JOURNEY_BLUEPRINT.md`, `CURRENT_CONTEXT_FLOW.md`,
`MULTI_PROTOCOL_PLATFORM.md`, `LONG_TERM_TASK_MANAGEMENT_MCP.md`,
`TENANT_LIFECYCLE_SCHEMA_REGISTER.md`, `UNIFIED_GOVERNANCE_SPEC.md`,
`WORKBENCH_DOCTRINE.md`, `SPINE_INTELLIGENCE_AGENT.md`,
`CONNECTOR_RUNTIME_PROOF.md`, `ADAPTIVE_*`, `PRODUCT_NARRATIVE.md`,
`STAKEHOLDER_PITCH.md`, `CUSTOMER_ZERO_DAILY_OPERATING_MANUAL.md`.

Useful within their subject; they do not define platform doctrine. Where one
disagrees with group A, group A wins.

## Current platform statement

```text
Flow D tenant/authority binding
→ Flow A structured data / Flow B evidence / Flow C cognitive candidates
→ Operational Spine
→ promotion record + required authority
→ Governed Spine Writer
→ Neon Fortress
→ search/projection rehydration
→ one RBAC Workbench + contextual Silent Twin
→ Governance → Hermes → provider → reconciled outcome
```

Neon is canonical truth. D1/KV are bounded operational state. Aging never
creates promotion authority. Department, role and industry are projection
dimensions, not database partitions.

## Messaging kit

**Your work, ready for you. The hard lifting, handled. You stay in control.**

IntegrateWise helps people stop spending their day hunting for information, reconstructing context, checking every tool, and starting routine work from zero. It connects the tools they already use and prepares the work before they arrive.

### Start here

- [Daily-Work Product Narrative](PRODUCT_NARRATIVE.md) — the customer-facing story, daily job cycle, and product behavior.
- [Stakeholder Pitch](STAKEHOLDER_PITCH.md) — a concise product and sales narrative.
- [Messaging Guide](../marketing/MESSAGING_GUIDE.md) — website, sales, and demo language that stays grounded in buyer pain.
- [Platform](../PLATFORM.md) — current internal implementation reference; not customer-facing messaging. (Supersedes `PLATFORM_ARCHITECTURE.md`, group C.)

### The customer promise

The product should feel like this: the user opens IntegrateWise, sees what changed, understands what needs attention, picks up where they left off, and starts with the information and draft work already assembled.

AI reads, connects, remembers, notices, organizes, drafts, and tracks. It does not send, change, decide, or run work on its own. The user remains in control.

### Audience guide

| Audience             | Lead with                                                          | Avoid leading with                                  |
| -------------------- | ------------------------------------------------------------------ | --------------------------------------------------- |
| Daily users          | Less hunting, less context rebuilding, better preparation          | Architecture, memory systems, governance, AI models |
| Buyers               | Reclaim productive time and reduce follow-up risk                  | Platform domains and provider choices               |
| Technical evaluators | Connected sources, grounded context, user approval, safe execution | Marketing claims without product proof              |
| Engineering          | Platform contracts and architecture laws                           | Buyer-facing positioning                            |

### Source basis

The buyer-facing documents are grounded in the supplied user, sales, and lifecycle writeups. They intentionally avoid unverified market sizing, revenue, traction, security certification, or customer-outcome claims.
