# ADR-2026-10-07-02 — Workbench route assembly (bindings + store, no client REST hydration)

**Status:** ACCEPTED — 2026-10-07 (founder Workbench runtime rule)

**Related:**

- [ADR-2026-10-03-01](./ADR-2026-10-03-01-workbench-cloudflare-workers-edge-bff.md) — Workbench Worker + Static Assets + Edge BFF
- [ADR-2026-10-07-01](./ADR-2026-10-07-01-three-adapter-planes-and-store-contracts.md) — three adapter planes; `RelationalStoreAdapter`
- G-24 — SQL stays behind the store contract; vendor SDKs do not scatter through Workbench product code

---

## Context

Workbench routes were hydrating by asking the browser (or the Next route handler) to call many public REST endpoints and join the results:

```text
Browser
 ├─ GET /api/account
 ├─ GET /api/kpis
 ├─ GET /api/signals
 ├─ GET /api/work
 ├─ GET /api/context
 └─ GET /api/capabilities
        ↓
 Gateway HTTP
        ↓
 multiple Workers / DB calls
```

That pattern turns the client into a data assembler, adds public-network hops, and sequential waterfalls. It is the wrong optimization for Workbench, and it is not required by Spine governance.

The browser still talks to the Workbench deployment. What this ADR eliminates is **client REST hydration of a route**.

## Decision

### Invariant

> A Workbench route receives one assembled projection, not a collection of client-side API responses.

Canonical read path:

```text
Route
→ resolve identity / tenant / workspace
→ determine projection
→ construct RouteDataRequirements
→ parallel bound reads
→ SQL through RelationalStoreAdapter
→ assemble ActiveContextBundle
→ projection
→ stream / render Workbench
```

Target topology:

```text
Browser
   ↓ one route / navigation
Workbench Worker
   ↓
Route Context Assembler
   ├─ Service Binding → Spine
   ├─ Service Binding → Context
   ├─ Service Binding → Capability
   ├─ RelationalStoreAdapter → SQL
   ├─ KV / Cache binding
   └─ Durable Object where stateful coordination is required
        ↓
ActiveContextBundle / Projection
        ↓
one hydrated Workbench route
```

### 1. SQL remains behind the store contract

Workbench product code does **not** import Neon, `postgres`, Hyperdrive clients, or other vendor SDKs.

Reads use parameterized functions on `RelationalStoreAdapter`:

- `getAccountContext(store, tenantId, accountId)`
- `getKpisForEntity(store, tenantId, entityId)`
- `getSignalsForEntity(store, tenantId, entityId)`
- `getOpenWork(store, tenantId, principalId)`

Physical binding stays:

```text
Neon / Supabase Postgres / RDS / Hyperdrive / …
        ↓
RelationalStoreAdapter
        ↓
Workbench read model
```

Read models (`workbench_account_360`, `workbench_today`, …) are **projections**, never a second source of truth. Canonical Spine remains authoritative.

### 2. Cloudflare service bindings are transport, not authority

For Workers inside the controlled Cloudflare deployment, prefer:

```text
env.SPINE
env.CONTEXT
env.CAPABILITY
env.CONTINUITY
```

over `fetch("https://gateway…")`.

A binding removes the public hop. It does **not** bypass One Access, tenant isolation, authority, Govern, Hermes, or reconciliation.

### 3. Reads and writes are different paths

| Kind | Path |
| --- | --- |
| Fast Workbench reads | Workbench → bindings / `RelationalStoreAdapter` → canonical / read-model data |
| Consequential mutations | Workbench → CapabilityIntent → Gateway / Govern → Hermes → AuthorizedExecutionCommand → provider → observe → reconcile |

Optimize reads aggressively. Do not optimize writes around Spine governance.

### 4. Route-level data contracts and parallelism

Each route has a **catalog** of `RouteDataRequirements`. The assembler executes **enabled** slices in parallel (`Promise.all`). Sequential waterfalls (account → kpis → signals → work → capabilities) are forbidden for independent slices.

Identity / tenant / projection resolution may precede data slices. Data slices that do not depend on each other start together.

**Projection names are evidence claims.** Account 360 is legitimate only when the tenant has sufficient **semantic context-domain coverage** (customer, commercial, support, communications, work — vendor-neutral). `ACCOUNT_360_REQUIREMENTS` is an operational **read slice catalog** for parallel assembly when store/bindings exist; it is **not** the legitimacy gate and not a time-based hydration schedule.

Coverage evaluation (Projection Engine + assembler):

```text
Connected sources → discovered capabilities → normalized context
→ context-domain coverage → eligibility (UNAVAILABLE | PARTIAL | READY)
```

UI labels: CRM-only → **Account Overview**; CRM + billing + support (partial) → **Account Context**; full required domains → **Account 360**. A PARTIAL projection must not label itself as Account 360.

My Work and other routes use tool-gated slice enablement; Instant hydration still avoids blocking on Deep slices.

### 5. Instant / Operational / Deep hydration

| Level | Target | Contents |
| --- | --- | --- |
| Instant | first usable route | identity, tenant/workspace, route shell, active entity, critical summary, navigation |
| Operational | usable work | KPIs, signals, open Work, goals, risks, recent activity |
| Deep | deferred | history, large timelines, documents, full graph, deep AI context, long continuity, analytics |

Do not block route rendering on Deep context.

### 6. Cache by data semantics

| Class | Guidance |
| --- | --- |
| Capability definitions, projection manifests, navigation, schema metadata | minutes–hours |
| Organization configuration | minutes |
| Business summaries | seconds |
| Work / approvals / signals / account health / continuity | fresh or event-invalidated |
| Identity / authority | authoritative — do not cache as truth |

### 7. Performance SLOs (internal)

| Stage | Target |
| --- | ---: |
| Auth + tenant resolution | `<100 ms` internal |
| Critical SQL / read-model query | `<100–150 ms` |
| Binding calls | `<100 ms` typical |
| Instant context assembly | `<500 ms` |
| Operational context | `<1.5 s` |
| Existing canonical context target | `<3 s` maximum |
| Client API waterfalls for route hydration | **0** |

## Consequences

- `@spineworkspace/context-contracts` owns `RouteDataRequirements`, hydration levels, assembler, and parameterized store queries.
- `services/workbench` owns the Worker entry: assembled-route reads internally; mutations still proxy through Gateway.
- `apps/web` RSC may still resolve identity through Gateway until OpenNext runs with Worker bindings; after profile resolution it must not waterfall compose then context.
- Client components that previously fetched `/api/spine/business-context` for a route consume an assembled payload instead.
- Unbound assembler (no store, no Spine binding) fails closed — it does not fall back to a browser REST fan-out.

## Out of scope

- G-24 live second-host proof (Supabase/RDS as a second physical Spine).
- TEST lane T1/T2/T3 go-live.
- Changing the governed write path.
