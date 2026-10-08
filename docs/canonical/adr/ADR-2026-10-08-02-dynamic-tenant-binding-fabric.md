# ADR-2026-10-08-02 — Dynamic Tenant Binding Fabric

**Status:** ACCEPTED — 2026-10-08 (founder correction of first-customer certification framing)

**Amends** [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](../00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) §5 (binding fabric) and [`CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md`](../CONTEXT-FIRST-MASTER-IMPLEMENTATION-PLAN.md) M5 / MP-13.

**Does not replace** [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](../07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md). Flow D remains the binding flow. This ADR forbids treating Flow D, One Access, or Context Assembly as a special first-tenant implementation.

**Related:** ADR-2026-10-08-01 (context-first plan); ADR-2026-09-04-14 (four flows); ADR-2026-09-04-09 (ConnectionBinding).

---

## Context

A gap audit incorrectly framed a multi-tenant platform requirement as a first-customer certification exercise (one connected Customer Zero, one payment-failure journey). That is an architectural error.

SpineWorkspace must dynamically resolve and bind every tenant, every workspace, every connected host, and every authorized capability. No tenant requires hardcoded configuration, Customer Zero mappings, or manually customized onboarding.

Customer Zero is an ordinary tenant that uses exactly the same dynamic binding architecture as every other tenant.

## Decision

### Binding fabric

```text
One Access — Authenticated Principal
  verified identity, memberships, selected tenant, authority
        │
        ▼
Dynamic Tenant / Workspace Resolver
  runtime membership lookup — no static default tenant
        │
        ├── Tenant A → Workspace(s) → discovered hosts + approved bindings
        ├── Tenant B → Workspace(s) → discovered hosts + approved bindings
        └── Tenant N → Workspace(s) → discovered hosts + approved bindings
        │
        ▼
Flow D — Dynamic Binding and Authorization
  Host · Connector · MCP · Agent · Tool · Capability · Credential reference · Grants
        │
        ▼
Shared Spine Fabric
  logically isolated tenant context, relationships, Work, governed memory
        │
        ▼
Context Assembly → Workbench + Twin → Governed Execution
  every request uses its own verified tenant, workspace, and capability scope
```

### Cardinality and authority

| Binding | Cardinality | Source of authority |
| --- | --- | --- |
| Principal → Tenant | Many-to-many | Verified membership. D1 `tenant_users` is the projection: `id` is the membership row, `principal_id` is the person, unique on `(tenant_id, principal_id)` and `(tenant_id, email)`. |
| Tenant → Workspace | One-to-many | Runtime workspace registry |
| Workspace → Connected Host | One-to-many | Authorized host registration |
| Host → Provider/Connector | One-to-many | Host discovery + connection binding |
| Tenant → Capability | Many-to-many | Capability grants and governance |
| Tenant → Business Context | Tenant-scoped graph | Spine Fabric |
| Work → Context Assembly | Dynamic per request | Verified Work scope and policy |
| Capability → Execution | Per authorized intent | Governance + Hermes |

A user belonging to multiple tenants must explicitly select an authorized active tenant. A tenant can have multiple connected hosts, each with independently scoped credentials and capabilities.

Discovery is not authorization. Flow D turns discovered resources into usable bindings only after verifying ownership, consent, scope, and policy.

### Certification target

Certify the **generic tenant lifecycle and dynamic binding mechanism** so the same product path works for any authorized tenant without tenant-specific code or deployment changes:

1. A new tenant signs up or is provisioned, receives a workspace, and enters My Work.
2. An existing tenant authenticates and restores its registered workspaces and active bindings.
3. A host connects and reports its discovered estate.
4. Flow D creates and updates authorized connection and capability bindings dynamically.
5. Flows A/B/C populate tenant-isolated business context.
6. Context Assembly, Workbench, Twin, and governance resolve data and tools against that tenant's verified bindings.
7. Changes to membership, host connections, permissions, or capabilities are reflected dynamically without redeployment.

UAT uses multiple independently provisioned tenants (different providers, shared users, multiple workspaces, revoked connections, attempted cross-tenant access). Those are representative tests of a generic mechanism — not a special implementation for a first tenant.

A payment-failure Work item remains a useful **example** of Flows A–C + Context Assembly + governed execution. It is not the definition of tenant certification.

### Invariants

- No `DEFAULT_TENANT_ID` in live execution.
- No hardcoded `iw-customer-zero` fallback or product branch.
- No tenant identity derived from email domain or an unsigned JWT.
- No shared tenant credentials or unscoped service-secret tenant selection.
- No tenant-specific branches in product logic.
- No static list determining which tenant can use which discovered host.
- No configuration YAML as the source of individual tenant memberships.
- No cross-tenant data, memory, tool access, or execution.
- Compiled configuration defines platform behavior; runtime bindings define each tenant's authorized estate.

`FORBIDDEN_TENANT_FALLBACKS` (including `iw-customer-zero`) remains a denylist of **silent substitutions**. It is not a statement that Customer Zero is a different product path. Customer Zero may be the active tenant only when it is a verified membership.

## Consequences

- Remaining live `if (tenantId === CUSTOMER_ZERO_TENANT_ID)` product branches are defects.
- Twin entitlement, workspace resolution, My Work provision, and membership sync are generic.
- Membership projection is fail-closed. `ensureVerifiedTenantMembership` returns an explicit result. A failed write does not continue as a successful session.
- D1 migration `sql-migrations/d1/023_tenant_users_principal_membership.sql` backfills `principal_id` from the existing row id, then allows one principal to hold an independent role in each tenant.
- MP-13 / T1–T3 prove the generic lifecycle on TEST, not Customer Zero as the product.
- P0 is **Dynamic Multi-Tenant Authority and Binding Closure**: One Access + Flow D + tenant-scoped Context Assembly + governed execution together.
