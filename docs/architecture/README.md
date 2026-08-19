# IntegrateWise Architecture and Product Documentation

**Status:** Pointer index
**Updated:** 2026-08-11

## Authority

> ### → [**INTEGRATEWISE_ARCHITECTURE.md — canonical authority**](INTEGRATEWISE_ARCHITECTURE.md)
>
> This is the primary architecture authority. If another architecture, visual,
> pointer, or retained specification conflicts with it, this document wins,
> subject to its recorded specification amendments.

> ### → [**SPEC_AMENDMENTS_v1.md — canonical amendment**](SPEC_AMENDMENTS_v1.md)
>
> Required implementation corrections. These amendments supersede conflicting
> statements in the primary architecture and earlier architecture documents.

> ### → [**Final Architecture — visual companion**](../final-architecture.html)
>
> Informative visual companion. It does not create independent architecture
> authority and must be updated from the canonical Markdown when the two differ.

Eleven specifications remain authoritative for their own implementation detail, subordinate to
the document above:

1. [Tenant Spine: Fortress, Operational Cache and Flow Model](TENANT_SPINE_FORTRESS_OPERATIONAL_FLOW_MODEL.md)
2. [Canonical Spine Schema Foundation](CANONICAL_SPINE_SCHEMA_FOUNDATION.md)
3. [Spine Entity Table Schema](SPINE_ENTITY_TABLE_SCHEMA.md)
4. [Tenant Lifecycle Schema Register](TENANT_LIFECYCLE_SCHEMA_REGISTER.md)
5. [App Category / Entity Domain Classification](APP_CATEGORY_ENTITY_DOMAIN_CLASSIFICATION.md)
6. [Workbench Role Capability Map](WORKBENCH_ROLE_CAPABILITY_MAP.md)
7. [IW-Spine-Network Plugin and MCP Marketplace Contract](IW_SPINE_NETWORK_PLUGIN_AND_MCP_MARKETPLACE_CONTRACT.md)
8. [Frontend Platform API and Discovery Spec](FRONTEND_PLATFORM_API_AND_DISCOVERY_SPEC.md)
9. [Runtime Substrate and Surface Contract](RUNTIME_SUBSTRATE_AND_SURFACE_CONTRACT.md)
10. [Codebase Excavation](CODEBASE_EXCAVATION.md) — the drift baseline
11. [Host-Aware Continuity Runtime Spec](HOST_AWARE_CONTINUITY_RUNTIME_SPEC.md)

The [Canonical Ecosystem Coverage Companion](CANONICAL_ECOSYSTEM_COVERAGE_COMPANION.md)
is the current repository-wide implementation map. It accounts for application, domain,
package, Worker, configuration, deployment, migration, marketplace, control-surface, and
documentation boundaries; separates configured wiring from runtime proof; and carries the
dependency-ordered remediation ledger. It is an implementation companion, not an additional
architecture authority.

The [Deployment Prerequisites](DEPLOYMENT_PREREQUISITES.md)
defines the mandatory infrastructure, contract, and proof gates that must exist
before any deployment event. It is a release prerequisite, subordinate to the
canonical architecture.

The [System-Gap Execution Roadmap](SYSTEM_GAP_EXECUTION_ROADMAP.md)
defines the workstreams for closing identified gaps before deployment. It is
a release prerequisite, subordinate to the canonical architecture and the
deployment prerequisites.

The [Product Statement Reconciliation (2026-08-13)](PRODUCT_STATEMENT_RECONCILIATION_2026-08-13.md)
records the current product narration against this authority. It is a source-input and
decision record, not an additional architecture authority.

## Microfrontends (three invokable surfaces)

Three host-neutral, composable microfrontends — other surfaces invoke them:

| #   | Package                              | Role                                                                       | Status        |
| --- | ------------------------------------ | -------------------------------------------------------------------------- | ------------- |
| 1   | `@integratewise/auth-connectors-mfe` | Universal identity, grants, discovery, connector tray, capability matrices | ✅ Scaffolded |
| 2   | `@integratewise/auth-onboarding-mfe` | Login / signup / onboarding flow                                           | ✅ Scaffolded |
| 3   | `@integratewise/platform-mfe`        | Platform Control Board — all kernel features                               | ✅ Scaffolded |

Host is detected during onboarding, not selected at runtime. Connector tray = projections from connected host.

Everything else in this directory is absorbed, superseded or lineage. See
[Appendix L](INTEGRATEWISE_ARCHITECTURE.md#appendix-l--document-disposition) for the
disposition of all 94 files.

Files in `source/`, files explicitly marked Historical/Superseded and older
versioned architecture documents are lineage, not current authority.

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
- [Platform Architecture](PLATFORM_ARCHITECTURE.md) — internal implementation reference; not customer-facing messaging.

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
