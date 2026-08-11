# 06 — Adaptive Spine and Continuity Ontology

**Status:** Canonical

## Definition

The Adaptive Spine is the canonical connected model of operational work state.
It stores verified entities, relationships, lifecycle, provenance, permissions,
capabilities, and timeline. Continuity preserves and transfers the minimum
relevant context across time, systems, humans, and agents.

```text
SPINE = canonical storage + governed derivation
```

Memory, retrieval indexes, projections, provider records, and UI caches do not
replace canonical truth.

## Canonical entity contract

Every Spine entity owns:

- canonical identity, including tenant scope;
- structured fields;
- relationships;
- temporal history;
- provenance and evidence;
- permissions;
- available capabilities.

The code-backed core currently includes `Connection`, `Connector`, `SyncJob`,
`Webhook`, `Schema`, `Capability`, and `TimelineEvent` in
`packages/spine-entities/`.

## Ontology

- **Event:** an observed fact with source, time, tenant, subject, provenance, and
  correlation.
- **Entity:** a durable identity representing a thing relevant to work.
- **Relationship:** a typed, scoped, temporal connection between entities.
- **Synthesis:** a derived interpretation with evidence and confidence; it
  remains non-authoritative until governed promotion.
- **Outcome:** the observed result of work or execution that may become new
  canonical state.

## Effective tenant schema

```text
Mandatory Base Spine
+ Connector Expansion
+ Department Expansion
+ Industry Expansion
+ Role Expansion
+ Tenant Expansion
= Effective Tenant Spine
```

Expansions are additive, versioned, provenance-bearing, and compatible with the
Base Spine. No connector, role, or tenant may redefine or remove the minimum
contract.

## State ownership

| State                                                                   | Owner                 |
| ----------------------------------------------------------------------- | --------------------- |
| Canonical truth, relationships, governance artifacts, promoted outcomes | Neon                  |
| Files, raw payloads, documents, immutable evidence                      | R2                    |
| Active context, idempotency, projection snapshots, operational indexes  | D1                    |
| Short-lived sessions, hot projections, status, invalidation             | KV                    |
| Embeddings and retrieval indexes                                        | Vectorize / AI Search |

D1, KV, vector indexes, and memory services are bounded supporting state, not
independent systems of record.

## Promotion law

Only Pipeline promotion writes canonical Spine truth. Workbench, Twin, MCP,
connectors, projections, and browser code may submit observations, drafts, or
proposals but cannot write Neon directly.
