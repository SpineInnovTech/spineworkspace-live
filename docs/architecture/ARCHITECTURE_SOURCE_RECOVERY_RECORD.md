# Architecture Source Recovery Record

**Status:** Active recovery record — restoration blocked pending reconciliation  
**Date:** 2026-08-21  
**Missing target:** `docs/architecture/INTEGRATEWISE_ARCHITECTURE.md`  
**Declared owner:** Repository root `AGENTS.md`

## Decision summary

The newest recoverable source is the v2.2 `INTEGRATEWISE_ARCHITECTURE.md` contained in `docs/architecture/archive/Archive 3.zip`. It must **not** be restored unchanged as active authority because the document contains two incompatible storage baselines.

The recovery path is:

1. preserve the archive as immutable evidence;
2. extract and compare in a temporary/read-only context;
3. resolve the storage and implementation-status contradictions in a new reviewed revision;
4. record the decision in ADR 009; and
5. restore the reconciled document at the declared active path with a recorded source hash.

## Candidate inventory

| Source | Declared version/date | SHA-256 | Disposition |
| --- | --- | --- | --- |
| `architecture/archive/Archive.zip` → `INTEGRATEWISE_ARCHITECTURE.md` | v2.1 · 2026-07-31 | `270c79515e8539090ddd8d00b41536da91cc41b034e08e4dcaf05451d3342010` | Retain as lineage. |
| `architecture/archive/Archive 2.zip` → `INTEGRATEWISE_ARCHITECTURE.md` | v2.1 · 2026-07-31 | `ec8ecc8b2aa1ea3dc136542b1c184a9c474999cb4b925e61733dc0e7bd6b3a58` | Retain as distinct lineage; same version does not mean same content. |
| `architecture/archive/Archive 3.zip` → `INTEGRATEWISE_ARCHITECTURE.md` | v2.2 · 2026-08-06 | `772265b5332ddc1529a77f7a3193acd6d2e084da7fa2580975f4e409efe5b1bb` | **ADAPT** into reconciled authority candidate. |

## Why Archive 3 is the leading source pack

It is the newest dated candidate and includes:

- `INTEGRATEWISE_ARCHITECTURE.md` v2.2;
- `SYSTEM_ARCHITECTURE_CANONICAL.md`;
- `SPEC_AMENDMENTS_v1.md`;
- architecture constitutions and implementation contracts;
- a document disposition appendix;
- implementation inventory, drift register, E2E gaps, and Book-of-Record baseline.

This makes it the strongest source for recovery, not an automatically valid active document.

## Blocking internal contradiction: storage authority

### Main architecture baseline — Part II

The v2.2 source states:

- Neon/Postgres is canonical business truth;
- D1 holds bounded active context, idempotency, runtime indexes, and projection snapshots;
- D1/KV state is rebuildable;
- browsers and Twin do not write Neon directly;
- Pipeline is the sole canonical writer through the governed path.

This is consistent with the currently present `CANONICAL_SPINE_SCHEMA.sql` header and the frontend/backend mapping created in this documentation program.

### Embedded Book-of-Record baseline — Part VII

The same source later states:

- per-tenant D1 owns live operational state including workspaces, users, roles, permissions, entities, relationships, work, communications, approvals, and audit;
- the core vertical loop writes to D1 and updates the projection;
- verified operational state updates the D1 Spine;
- every tenant Worker has its own D1.

That is not merely a terminology difference. It changes canonical write ownership, recovery semantics, tenant provisioning, migration authority, and the meaning of reconciliation.

### Required resolution

ADR 009 must classify every durable data class explicitly:

| Data class | Required decision |
| --- | --- |
| Tenant/org registry, subscription, environment registry | Canonical store and control-plane owner. |
| Business entities and relationships | Canonical write owner and read projection. |
| Work items, approvals, policy decisions, audit | Canonical versus operational classification. |
| Active context, idempotency, cursors, snapshots | Bounded store, TTL/rebuild behavior. |
| Memory candidates and promoted memory | Candidate, promotion gate, canonical store, read projection. |
| Provider receipts and reconciliation outcomes | Durable source, canonical promotion, evidence retention. |

No use of “Postgres/D1” as a combined tier is acceptable. Each row needs one owner, one writer, one recovery rule, and one promotion path.

## Other recovery checks

| Area | v2.2 declaration | Current evidence requirement |
| --- | --- | --- |
| Identity | Clerk canonical; Descope conflict noted as open decision. | Verify current browser/session and Gateway paths before freezing. |
| One Workbench | One surface, contextual projections. | Reconcile duplicate `app/` and `src/app/` route trees and legacy redirects. |
| Public MCP | Exactly 19 tools. | Matches the frozen list in `packages/gateway-sdk/spine-tools.ts`; deployment still unverified. |
| Gateway | Sole trusted dispatch boundary. | Reconcile BFF fallback behavior, service-name mismatches, and deployed bindings. |
| Execution | Capability → Governance → approval → Hermes → receipt → reconciliation. | Execute functional cases FWB-040–050 and FWB-087. |
| Go-live | Evidence-gated and environment-isolated. | Resolve Pages/SSR output, D1 isolation, queue/service binding drift. |

## Restoration acceptance criteria

The active architecture file may be restored only when:

- [ ] exact source archive and entry hash are approved;
- [ ] storage authority contradiction is resolved by ADR 009;
- [ ] identity authority is explicitly decided or marked with a safe interim rule;
- [ ] implementation inventory is date-labelled and separated from architecture intent;
- [ ] current code/test evidence is rechecked for route, binding, writer, and execution claims;
- [ ] Appendix L dispositions are reconciled with the actual working tree;
- [ ] the resulting document has one version, one date, and one authority statement;
- [ ] `AGENTS.md` remains derived from and consistent with the restored document.

## Preservation rule

The three ZIP archives remain read-only lineage sources. This recovery record does not authorize extraction into active paths, deletion of older candidates, or restoration of any of the 740 currently deleted tracked documents.
