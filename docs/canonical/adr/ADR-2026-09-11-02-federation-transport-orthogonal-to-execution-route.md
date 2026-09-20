# ADR-2026-09-11-02 — Federation transport is orthogonal to the execution route

**Status:** ACCEPTED — 2026-09-11
**Additive to:** [ADR-2026-09-11-01](./ADR-2026-09-11-01-host-federation-boundary.md) (host federation boundary) and [ADR-2026-09-03-01](./ADR-2026-09-03-01-local-execution-route-scope.md) (local execution route scope). It records an engineering decision about how the section-4 federation vocabulary from [`../09-CAPABILITY-FABRIC-AND-ADK.md`](../09-CAPABILITY-FABRIC-AND-ADK.md) is introduced in code without touching the frozen, planHash-bound execution contract. It introduces no new authority model and does not supersede either ADR; `00` and ADR-2026-09-06-03 remain the authority model.

## Context

The `09` specification (section 4/5) describes a federated capability by two axes that share no values:

- **`transport`** — `"mcp" | "host_api" | "native_oauth" | "local" | "a2a"` — the mechanism by which a connected host _exposes_ a capability, discovered at bind time.
- **`route`** — in code, `export type CapabilityRoute = "connector" | "mcp_pool";` (`packages/capability/src/contracts.ts`) — the server-side dispatcher the runtime _operates_, stamped into the immutable `ExecutionPlan` (`execution-plan.ts:74/120`) and included in `contentHash(body)` (`execution-plan.ts:128`), so the approved `planHash` binds the route choice.

[ADR-2026-09-03-01](./ADR-2026-09-03-01-local-execution-route-scope.md) froze that the fabric models only the routes the server runtime actually operates (`connector`, `mcp_pool`); `local` is a client-proximity path, not a server adapter. The `09` reconciliation note already flags that `local`, `a2a`, `host_api` and `native_oauth` are _transports_, not server routes. Naively adopting the section-4 vocabulary under the existing `CapabilityRoute` name — or feeding `transport` into the plan — would either break `planHash` or silently reinterpret a frozen field (G-32/G-33 in [`../17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md`](../17-IMPLEMENTATION-ALIGNMENT-AND-GAP-REGISTER.md)).

There are also three distinct "binding/connection" concepts that the section-4 `ConnectionBinding` shape risks conflating: the canonical `ConnectionBinding` **entity** (`packages/spine-schema`, `kind: "entity"`, prefix `cnb_`), the tenant-owned runtime **`Connection`** type (`ConnectionStatus = healthy|degraded|expired|revoked|unavailable`), and the section-4 runtime **`ConnectionBinding`** discovery/binding record.

## Decision

1. **`transport` is orthogonal to `route`.** `transport` describes HOW a host exposes a capability (federation/discovery axis); `route` names WHICH server dispatcher the runtime uses (execution axis). They are modelled as separate types. `CapabilityTransport` is added as a new, additive enum and carried on the runtime `ConnectionBinding` type, on `CapabilityRouteDescriptor`, and as an optional `transport?` on `ToolCapability`. It is **never** stamped into the `ExecutionPlan` body and **never** part of `planHash`. The frozen `CapabilityRoute` union is left unchanged.

2. **The runtime `ConnectionBinding` type is additive and distinct.** A runtime `ConnectionBinding` TypeScript type is added in `packages/capability/src/contracts.ts` carrying the section-4/5 lifecycle fields, and the corresponding runtime-schema columns are added to `packages/spine-schema/src/tenant-schema.ts` as `required: false` (no existing field removed or made required). This runtime type is documented as DISTINCT from both the canonical `cnb_` `ConnectionBinding` entity and the tenant-owned runtime `Connection` type; the distinction is load-bearing and must not be collapsed.

3. **The section-4 route object lands as `CapabilityRouteDescriptor`, beside the union.** Rather than renaming the frozen union, a distinctly named `CapabilityRouteDescriptor` type carries the section-4 discovery/eligibility record. Whether to eventually rename the union remains a founder decision (G-32 / ADR-2026-09-11-01).

## Consequences

- The immutable `ExecutionPlan` and its `planHash` are byte-identical before and after these additions, proven by a pinned-hash regression test (`packages/capability/src/federation-contracts.test.ts`). The approval binding is preserved.
- The fabric can now record how a federated capability is exposed (`transport`) and its binding lifecycle (`authorizationStatus`, `discoveredAt`, `expiresAt`, `capabilityVersion`, `policyRefs`, `grantedScopes`, `health`) without any change to the execution dispatcher set.
- All additions are optional/additive and backward-compatible; existing tools, plans, and `ConnectionBinding` consumers are unaffected.
- This ADR decides only the orthogonality and additive-shape questions. The `CapabilityRoute` union rename and any promotion of `09` above `00` remain founder decisions (see ADR-2026-09-11-01).
