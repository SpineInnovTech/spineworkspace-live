# ADR-2026-10-07-01 — Three adapter planes and infrastructure store contracts

**Status:** ACCEPTED — 2026-10-07 (architecture + package contract; provider implementations incremental)

**Related:**

- [ADR-2026-09-15-01](./ADR-2026-09-15-01-physical-storage-authority.md) — logical Spine vs physical placement
- [ADR-2026-09-04-06](./ADR-2026-09-04-06-source-system-authority.md) — source systems remain authoritative for their domains
- `packages/capability/` — Capability-First Connectivity (plane 2 resolution, not plane 1)
- `packages/spine-schema/src/mapping-plane.ts` — versioned field mapping (plane 2 → plane 3)
- `packages/adapters/` — infrastructure store contracts (plane 1)

## Context

Contributors and integrators routinely conflate two different adaptability problems:

1. **Where SpineWorkspace persists platform state** (Neon, D1, KV, R2, Redis-class cache, future Postgres-compatible hosts).
2. **Which business systems a tenant connects** (Salesforce vs HubSpot vs Pipedrive, Jira vs Linear, etc.).

Treating them as one “dynamic adapter” causes product defects: tenant-specific `if (crm === …)` branches in Workbench code, or customer Supabase mistaken for the Business Context Spine logical authority.

Founder canon and ADR-2026-09-15-01 already state that the Spine is a **logical contract**; physical placement is revisable by ADR. This ADR names the **three planes**, defines **neutral infrastructure store contracts**, and records what is proven vs open in the repository.

## Decision

### 1. Three adapter planes (never conflate)

```text
══════════════════════════════════════════════════════
PLANE 1 — INFRASTRUCTURE ADAPTER (deployment / substrate)
══════════════════════════════════════════════════════
RelationalStore · CacheStore · BlobStore · VectorStore · QueueStore · SecretsStore
Implementations: Neon, Supabase Postgres, Azure PG, RDS, Cockroach*; KV/Redis/Upstash; R2/S3; …

══════════════════════════════════════════════════════
PLANE 2 — SOURCE / PROVIDER ADAPTER (tenant connections)
══════════════════════════════════════════════════════
Discovery · provider schemas · connector sync · CapabilityIntent resolution
Implementations: Salesforce, HubSpot, Pipedrive, Stripe, Jira, Slack, host MCP, …
Contracts: capability registry, mapping_versions (tenant + provider + object)

══════════════════════════════════════════════════════
PLANE 3 — CANONICAL BUSINESS (Spine logical model)
══════════════════════════════════════════════════════
Account · Person · Opportunity · Work · KPI · Signal · evidence · continuity
Consumers: projections, Workbench, Twin, governance — never provider object names
```

**Portability boundary:** Plane 3 code and contracts **must not** import plane 1 provider SDKs or branch on plane 2 provider identities. Plane 2 expresses **semantic capabilities** (`crm.account.update`); plane 1 is selected by **deployment ADR**, not by tenant CRM choice.

\* CockroachDB and other Postgres-compatible engines may implement `RelationalStoreAdapter` with documented dialect/transaction caveats in a follow-on ADR or provider note.

### 2. Redis / KV vs relational truth

| Class | Role | Canonical use |
| --- | --- | --- |
| **RelationalStore** | Durable structured Business Context and control-plane rows (per ADR-2026-09-15-01 map) | Neon Postgres today; other Postgres-family via future bindings |
| **CacheStore** | Acceleration, ephemeral session, rate limits, disposable projection cache | Redis, Upstash, Cloudflare KV |
| **BlobStore** | Artifacts, KB objects, evidence blobs | R2, S3-class |

Redis must **not** replace relational truth unless an explicit ADR declares durable semantics for a named use case.

### 3. Provider convergence (plane 2 → 3)

Inbound path (MuleSoft-analogue, one semantic level higher):

```text
Provider object + fields
  → normalizer + entity resolution
  → MappingVersion (tenant_id, provider, provider_object → canonical_object, field_mappings)
  → canonical Spine records (external_source / external_id / external_ids map)
  → KPI · Signal · Work · projection
```

Workbench and Twin consume **plane 3** types only. CRM migration preserves canonical identity via `external_ids` and resolution — provider replacement ≠ business-context replacement.

### 4. Package contract (`@spineworkspace/adapters`)

Plane 1 **store interfaces** live in `packages/adapters/src/store-contracts.ts`:

- `RelationalStoreAdapter`
- `CacheStoreAdapter`
- `BlobStoreAdapter`

Provider-specific names (`NeonAdapter`, `RedisAdapter`, `R2Adapter`) **extend** these contracts for backward compatibility. New code should type against store contracts, not provider brands.

Plane 2 remains in `packages/capability`, `services/connector`, mapping plane schema, and registry manifests — **not** in `@spineworkspace/adapters`.

### 5. What is proven vs open (2026-10-07)

| Claim | Status |
| --- | --- |
| Logical Spine independent of a single physical DB | **Canonical** (ADR-2026-09-15-01) |
| Neutral relational/cache/blob **interfaces** in repo | **Accepted** (this ADR + `store-contracts.ts`) |
| Neon as default relational implementation | **Deployed map** |
| Supabase / Cockroach / Azure as drop-in relational implementations | **Not proven** — no adapters; contract only |
| Semantic CRM capabilities + resolver precedence | **Code present** — runtime certification open |
| Universal metadata-driven mapping for every connector | **Partial** — mapping plane + legacy fallback |
| Plane 3 free of provider-specific IDs in new schema | **Direction** — `external_source` / `external_id` in spine-schema |

## Consequences

- New infrastructure bindings implement `RelationalStoreAdapter` (or sibling store contracts), not ad hoc `NeonClient` types in product services.
- Gap **G-24** tracks relational portability proof (contract tests + second Postgres-compatible binding).
- Documentation and onboarding must use **plane vocabulary** when discussing “adapters.”
- Hyperdrive and external Postgres are **connectivity** for Workers or dedicated deployments — not automatic “customer Supabase is the Spine.”

## Compliance

- Product services in `apps/`, `services/`, `packages/` (except `packages/adapters` implementations) should depend on store **contracts** or D1/Neon bindings via deployment config, not hard-code “Neon-only” semantics in plane 3.
- Architecture boundary checks may be extended later to forbid plane 3 imports of `packages/adapters/neon` — tracked under G-24.
