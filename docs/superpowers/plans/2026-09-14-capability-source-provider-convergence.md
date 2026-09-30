# Capability Source Provider Convergence Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Converge runtime capability discovery behind the canonical `packages/capability/src/resolver.ts` by adding production host, managed, and IW-native source providers, preserving trusted identity, and preparing `CapabilityFabric`/Governance for a single resolver without migrating the public Gateway yet.

**Architecture:** Upstream callers continue to express only `CapabilityIntent`. Source providers translate existing runtime connection/binding state into `SourceDiscovery` records; the canonical resolver applies `host > managed > iw-native` precedence and terminal host authorization. Governance remains the authority that prepares immutable plans and decisions, Hermes remains the execution authority, and provider-specific HTTP/OAuth code remains in connector/adapter layers.

**Tech Stack:** TypeScript, Vitest, Cloudflare D1 structural interfaces, pnpm workspace, `@spineworkspace/capability`.

**Spec:** `docs/architecture/CAPABILITY_FIRST_CONFORMANCE.md`

## Global Constraints

- Resolution precedence is exactly `host > managed > iw-native`.
- Host authorization denial is terminal and must never fall through.
- Provider identity is provenance/execution metadata, never the semantic business contract.
- Trusted `tenantId`, `workspaceId`, and `actorId` must survive resolution unchanged.
- `tenant_connections` remains the non-secret operational connection home; credentials remain in connector/provider custody.
- The canonical `ConnectionBinding` entity/runtime shape is not silently collapsed into `tenant_connections`.
- No provider SDK, OAuth secret, or provider HTTP endpoint is introduced into Gateway, Governance, Workbench, Twin, Work, or Spine.
- Gateway migration is explicitly out of scope for this plan.

---

### Task 1: Repair canonical resolver authority context

**Files:**

- Modify: `packages/capability/src/resolver.test.ts`
- Modify: `packages/capability/src/resolver.ts`

**Interfaces:**

- Consumes: `resolveCapability(options, input): Promise<ResolutionResult>`
- Produces: successful `ResolvedCapabilityEnvelope` preserving `input.tenantId`, `input.workspaceId`, and `input.actor.actorId`.

- [ ] **Step 1: Write the failing regression test**

Add a test that resolves a host discovery and asserts:

```ts
expect(result.resolved.tenantId).toBe(INPUT.tenantId);
expect(result.resolved.workspaceId).toBe(INPUT.workspaceId);
expect(result.authority.actorId).toBe(INPUT.actor.actorId);
```

- [ ] **Step 2: Run focused resolver tests and verify RED**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- resolver.test.ts
```

Expected: FAIL because `buildEnvelope()` currently writes empty identity strings.

- [ ] **Step 3: Implement the minimal fix**

Change the successful path to call:

```ts
return buildEnvelope(best, authResult.grantedScopes ?? [], input);
```

and make `buildEnvelope` populate:

```ts
tenantId: input.tenantId,
workspaceId: input.workspaceId,
actorId: input.actor.actorId,
```

Remove resolver imports that are unused under the repository's `noUnusedLocals` setting.

- [ ] **Step 4: Verify GREEN and typecheck**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- resolver.test.ts
pnpm --filter @spineworkspace/capability typecheck
```

Expected: both PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/capability/src/resolver.ts packages/capability/src/resolver.test.ts
git commit -m "fix(capability): preserve resolver authority context"
```

---

### Task 2: Add source-provider ports and shared discovery projection

**Files:**

- Create: `packages/capability/src/source-providers.ts`
- Create: `packages/capability/src/source-providers.test.ts`
- Modify: `packages/capability/src/index.ts`

**Interfaces:**

- Consumes: `CapabilityRegistry`, `ConnectionLookup`, `ConnectionBinding`, `CapabilityRouteDescriptor`, `ResolveCapabilityInput`.
- Produces:
  - `ConnectionBindingLookup`
  - `CapabilityRouteLookup`
  - `HostCapabilitySourceProvider`
  - `ManagedCapabilitySourceProvider`
  - `IWNativeCapabilitySourceProvider`

- [ ] **Step 1: Write failing tests for source classification and discovery**

Cover these exact behaviors:

```ts
hostProvider.discover(INPUT); // only active + healthy host bindings/routes matching capability
managedProvider.discover(INPUT); // only managed runtime connections matching registered tool capability
nativeProvider.discover(INPUT); // only IW-native runtime connections matching registered tool capability
```

The tests must assert that each `SourceDiscovery` contains the semantic capability, tool capability, connection id/reference, scopes, transport, and a non-secret handler reference.

- [ ] **Step 2: Run tests and verify RED**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- source-providers.test.ts
```

Expected: FAIL because the provider classes do not exist.

- [ ] **Step 3: Implement the shared ports**

Define:

```ts
export interface ConnectionBindingLookup {
  listBindings(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId?: string;
  }): Promise<readonly ConnectionBinding[]>;
}

export interface CapabilityRouteLookup {
  listRoutes(query: {
    tenantId: string;
    workspaceId: string;
    capabilityId: string;
  }): Promise<readonly CapabilityRouteDescriptor[]>;
}
```

These ports keep the canonical `ConnectionBinding` lifecycle distinct from `tenant_connections` and make persistence/service location injectable.

- [ ] **Step 4: Implement `HostCapabilitySourceProvider`**

Behavior:

- source=`host`, priority=`1`
- read matching `ConnectionBinding` + `CapabilityRouteDescriptor`
- reject bindings unless `authorizationStatus === "active"` and `health === "healthy"`
- resolve semantic/tool capability from the canonical registry
- emit the route's declared transport and a handler reference derived from the route id/tool action name, never a credential or URL.

- [ ] **Step 5: Implement `ManagedCapabilitySourceProvider`**

Use `ConnectionLookup` plus a managed-connection classifier injected as:

```ts
export type ConnectionSourceClassifier = (connection: Connection) => "managed" | "iw-native" | null;
```

The default managed classifier must be metadata/config driven at composition time; it must not hardcode Pipedream into business contracts. A Pipedream-backed connection is classified as managed by the runtime composition layer, while the source provider only consumes the classification.

- [ ] **Step 6: Implement `IWNativeCapabilitySourceProvider`**

Use the same `ConnectionLookup` and registry, accepting only connections classified as `iw-native`. Emit transport from `tool.transport ?? "native_oauth"` and a stable handler reference from the tool capability id.

- [ ] **Step 7: Verify providers and package typecheck**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- source-providers.test.ts
pnpm --filter @spineworkspace/capability typecheck
```

Expected: PASS.

- [ ] **Step 8: Commit**

```bash
git add packages/capability/src/source-providers.ts packages/capability/src/source-providers.test.ts packages/capability/src/index.ts
git commit -m "feat(capability): add production source provider ports"
```

---

### Task 3: Add D1 operational connection composition without duplicating host bindings

**Files:**

- Modify: `packages/capability/src/d1-stores.ts`
- Create or modify test: `packages/capability/src/d1-stores.test.ts`

**Interfaces:**

- Consumes: existing `D1ConnectionLookup` over `tenant_connections`.
- Produces: source classification helpers for managed and IW-native operational connections; no new host-binding persistence table.

- [ ] **Step 1: Write failing tests for connection-source classification inputs**

Use D1 fixture rows where `connector_id`/`connection_type` identify runtime adapters and assert the composition layer can classify a connection as managed or IW-native without exposing credentials.

- [ ] **Step 2: Verify RED**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- d1-stores.test.ts
```

Expected: FAIL because no classification projection exists.

- [ ] **Step 3: Add a non-secret operational projection helper**

Keep `D1ConnectionLookup` unchanged as the canonical reader. Add only a helper/factory that composes `ConnectionSourceClassifier` from explicit runtime configuration, e.g. managed connector ids/types supplied by the deploying service. Do not infer "host" from `tenant_connections`.

- [ ] **Step 4: Verify tests/typecheck**

```bash
pnpm --filter @spineworkspace/capability test -- d1-stores.test.ts
pnpm --filter @spineworkspace/capability typecheck
```

Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add packages/capability/src/d1-stores.ts packages/capability/src/d1-stores.test.ts
git commit -m "feat(capability): classify operational connection sources"
```

---

### Task 4: Converge `CapabilityFabric` on the canonical resolver

**Files:**

- Modify: `packages/capability/src/fabric.ts`
- Modify/Create: `packages/capability/src/fabric.test.ts`

**Interfaces:**

- Consumes: `CapabilitySourceProvider[]`, `AuthorizationChecker`, existing `PolicySource`, `ConnectionLookup` for retrieving the chosen operational connection.
- Produces: `CapabilityFabric.prepareAction()` using the canonical `resolveCapability()` result rather than `FabricCapabilityResolver`.

- [ ] **Step 1: Write failing conformance tests**

Test the same semantic intent through host, managed, and IW-native provider sets and assert:

- identical semantic capability id
- identical governance-relevant risk/reversibility
- different source/provenance allowed
- host denial terminal
- prepared plan carries the resolved tenant/workspace/connection/tool and never re-picks provider after resolution.

- [ ] **Step 2: Verify RED**

```bash
pnpm --filter @spineworkspace/capability test -- fabric.test.ts
```

Expected: FAIL because `CapabilityFabric` still constructs `FabricCapabilityResolver` from `registry.ts`.

- [ ] **Step 3: Inject the canonical resolver dependencies**

Change `CapabilityFabric` construction to accept source providers + authorization checker. Preserve existing policy evaluation and immutable execution-plan creation. The Fabric must use the `ResolvedCapability` returned by `resolveCapability()` directly.

- [ ] **Step 4: Preserve connection retrieval as a post-resolution verification**

For managed/IW-native discoveries, retrieve the resolved `connectionId` from `ConnectionLookup` and fail closed if it disappeared between resolution and planning. For host discoveries that are represented by a `ConnectionBinding`, use a dedicated non-secret execution connection reference supplied by the source discovery/composition port; do not query Spine from `CapabilityFabric` and do not invent credentials.

- [ ] **Step 5: Verify tests/typecheck**

```bash
pnpm --filter @spineworkspace/capability test -- fabric.test.ts
pnpm --filter @spineworkspace/capability test
pnpm --filter @spineworkspace/capability typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/capability/src/fabric.ts packages/capability/src/fabric.test.ts
git commit -m "refactor(capability): converge fabric on canonical resolver"
```

---

### Task 5: Compose canonical source providers in Governance

**Files:**

- Modify: `services/govern/src/index.ts`
- Modify/Create: `services/govern/src/index.test.ts`
- Modify if required: `services/govern/wrangler.toml` or equivalent service-binding config

**Interfaces:**

- Consumes: canonical source-provider factories from `@spineworkspace/capability` and existing `CONNECTIONS_DB`.
- Produces: Governance `fabricFor(...)` using exactly one canonical resolver path.

- [ ] **Step 1: Write route-level failing tests**

For `/v1/capability/prepare`, prove that:

- caller provides semantic capability only
- host provider wins over managed/native
- host denial does not fall through
- managed falls back to IW-native when unavailable/unauthorized as allowed
- plan/decision creation still occurs only after canonical resolution.

- [ ] **Step 2: Verify RED**

```bash
pnpm --filter @spineworkspace/govern test -- index.test.ts
```

Expected: FAIL because Governance still instantiates `CapabilityFabric(createCanonicalRegistry(), D1ConnectionLookup, D1PolicySource)` and therefore uses the registry resolver.

- [ ] **Step 3: Compose managed + IW-native providers from `CONNECTIONS_DB`**

Use `D1ConnectionLookup` and explicit runtime classifier configuration. Pipedream is registered here as one managed adapter identifier/configuration, not embedded in the semantic capability or resolver.

- [ ] **Step 4: Add host discovery through an injected binding/route lookup**

Use an existing trusted internal binding/service if present. If no production persistence/service currently exposes `ConnectionBinding` + route descriptors, fail closed and expose host source as unavailable; do not create a duplicate D1 table in Governance. Record that missing persistence adapter as the remaining blocker for live Proof A.

- [ ] **Step 5: Verify Governance + capability package**

```bash
pnpm --filter @spineworkspace/govern test
pnpm --filter @spineworkspace/govern typecheck
pnpm --filter @spineworkspace/capability test
pnpm --filter @spineworkspace/capability typecheck
```

Expected: PASS for implemented composition. Live host proof remains blocked only if no authoritative host-binding lookup exists.

- [ ] **Step 6: Commit**

```bash
git add services/govern/src/index.ts services/govern/src/index.test.ts services/govern/wrangler.toml
git commit -m "refactor(govern): use canonical capability resolver"
```

---

### Task 6: Prove resolver convergence and document the remaining live blockers

**Files:**

- Create: `packages/capability/src/source-conformance.test.ts`
- Modify: `docs/architecture/CAPABILITY_FIRST_CONFORMANCE.md`

**Interfaces:**

- Consumes: production source-provider classes and canonical `CapabilityFabric` composition.
- Produces: executable source-conformance proof and an evidence-backed status update.

- [ ] **Step 1: Add table-driven three-source conformance tests**

Prove the same `CapabilityIntent("crm.account.update")` resolves through host, managed, and IW-native source providers with the same semantic/governance contract and preserved authority context.

- [ ] **Step 2: Add negative tests**

Prove:

- revoked/degraded host binding is not executable
- host authorization denial is terminal
- missing managed connection falls through to native
- no matching connection returns explicit unresolved result
- no provider credential or raw endpoint appears in `ResolvedCapabilityEnvelope`.

- [ ] **Step 3: Run full scoped verification**

```bash
pnpm --filter @spineworkspace/capability test
pnpm --filter @spineworkspace/capability typecheck
pnpm --filter @spineworkspace/govern test
pnpm --filter @spineworkspace/govern typecheck
```

Expected: 0 failures.

- [ ] **Step 4: Update conformance status**

Mark resolver convergence as implemented only when the scoped tests/typechecks pass. Keep Proof A/B/C runtime execution/evidence/reconciliation unchecked until live service-backed execution verifies them.

- [ ] **Step 5: Commit**

```bash
git add packages/capability/src/source-conformance.test.ts docs/architecture/CAPABILITY_FIRST_CONFORMANCE.md
git commit -m "test(capability): prove resolver source convergence"
```
