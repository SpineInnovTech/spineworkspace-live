# Capability-First Runtime Conformance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the canonical `@spineworkspace/capability` resolver preserve trusted identity and prove host → managed → iw-native transport independence before wiring the public Gateway to it.

**Architecture:** `CapabilityIntent` is the only upstream business contract. `packages/capability/src/resolver.ts` resolves an authorized source in canonical precedence order and returns tenant/workspace/actor provenance intact. Conformance tests then prove the same semantic capability can resolve through host, managed, and IW-native sources without changing the semantic/governance contract. Gateway adoption is a subsequent slice once this boundary is green.

**Tech Stack:** TypeScript, Vitest, pnpm workspace, `@spineworkspace/capability`.

**Spec:** `docs/architecture/CAPABILITY_FIRST_CONFORMANCE.md`

## Global Constraints

- Resolution precedence is exactly `host > managed > iw-native`.
- Host authorization denial is terminal and must never fall through.
- Provider identity is provenance/execution metadata, never the semantic business contract.
- Trusted `tenantId`, `workspaceId`, and `actorId` must survive resolution unchanged.
- No production provider SDK or provider HTTP call is introduced in this slice.

---

### Task 1: Preserve trusted identity in resolver output

**Files:**

- Modify: `packages/capability/src/resolver.test.ts`
- Modify: `packages/capability/src/resolver.ts`

**Interfaces:**

- Consumes: `resolveCapability(options, input): Promise<ResolutionResult>`
- Produces: successful `ResolvedCapabilityEnvelope` where `resolved.tenantId === input.tenantId`, `resolved.workspaceId === input.workspaceId`, and `authority.actorId === input.actor.actorId`.

- [ ] **Step 1: Write the failing test**

Add a test under `CapabilityResolver` that resolves a host capability and asserts:

```ts
expect(result.resolved.tenantId).toBe("tenant_001");
expect(result.resolved.workspaceId).toBe("ws_001");
expect(result.authority.actorId).toBe("actor_001");
```

- [ ] **Step 2: Run the focused test and verify RED**

Run:

```bash
pnpm --filter @spineworkspace/capability test -- resolver.test.ts
```

Expected: FAIL because `buildEnvelope()` currently writes empty strings for tenant, workspace, and actor identity.

- [ ] **Step 3: Implement the minimal fix**

Change `buildEnvelope` to receive `ResolveCapabilityInput` and populate:

```ts
resolved.tenantId = input.tenantId;
resolved.workspaceId = input.workspaceId;
authority.actorId = input.actor.actorId;
```

Call it as `buildEnvelope(best, authResult.grantedScopes ?? [], input)`.

- [ ] **Step 4: Run focused tests and verify GREEN**

```bash
pnpm --filter @spineworkspace/capability test -- resolver.test.ts
```

Expected: all resolver tests pass.

- [ ] **Step 5: Run package typecheck**

```bash
pnpm --filter @spineworkspace/capability typecheck
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add packages/capability/src/resolver.ts packages/capability/src/resolver.test.ts
git commit -m "fix(capability): preserve resolver authority context"
```

---

### Task 2: Prove three-source semantic invariance

**Files:**

- Create: `packages/capability/src/resolver.conformance.test.ts`

**Interfaces:**

- Consumes: `resolveCapability`, `CapabilitySourceProvider`, `AuthorizationChecker`, `ResolveCapabilityInput`.
- Produces: executable proof that the same `CapabilityIntent("crm.account.update")` resolves through all three source classes with identical semantic capability and governance-relevant tool risk/reversibility while execution source/transport differs.

- [ ] **Step 1: Write the failing conformance test**

Create a table-driven test for `host`, `managed`, and `iw-native` where each row supplies one discoverable source and asserts:

```ts
expect(result.resolved.semanticCapability.id).toBe("sem_crm_account_update");
expect(result.resolved.toolCapability.riskClass).toBe("medium");
expect(result.resolved.toolCapability.reversibility).toBe("compensatable");
expect(result.resolved.tenantId).toBe(INPUT.tenantId);
expect(result.resolved.workspaceId).toBe(INPUT.workspaceId);
expect(result.authority.actorId).toBe(INPUT.actor.actorId);
expect(result.source).toBe(expectedSource);
```

Also retain an explicit host-denial test proving `authorization_denied` rather than managed fallback.

- [ ] **Step 2: Run conformance test and verify RED if Task 1 is not yet green**

```bash
pnpm --filter @spineworkspace/capability test -- resolver.conformance.test.ts
```

Expected before Task 1 implementation: identity assertions fail. Expected after Task 1: PASS without additional production behavior.

- [ ] **Step 3: Run the full capability package test suite**

```bash
pnpm --filter @spineworkspace/capability test
```

Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add packages/capability/src/resolver.conformance.test.ts
git commit -m "test(capability): prove source-independent resolution contract"
```

---

### Task 3: Gateway convergence design check

**Files:**

- Read: `services/gateway/src/index.ts`
- Read: `packages/adk/src/resolver.ts`
- Read: `services/gateway/src/workbench-capabilities.ts`
- Read: `services/gateway/package.json`

**Interfaces:**

- Current public route: `POST /api/v1/capabilities/resolve`.
- Target dependency: `@spineworkspace/capability` canonical resolver, not `@spineworkspace/adk` provider/connector resolver.

- [ ] **Step 1: Record the exact legacy behavior to preserve or retire**

Confirm current route behavior for tier gating, tenant lookup, response codes, and request shape.

- [ ] **Step 2: Identify canonical source-provider ports**

Map host discovery, managed provider discovery, and IW-native discovery to existing runtime services without introducing provider SDKs into Gateway.

- [ ] **Step 3: Define the migration seam**

The Gateway should construct trusted `ActorContext` and `ResolveCapabilityInput`, call the canonical resolver, and pass only the resolved binding into governance/execution. It must not choose provider names itself.

- [ ] **Step 4: Start a separate TDD slice for Gateway wiring**

Gateway wiring must begin with route-level failing tests for request-shape normalization, host precedence, host-denial terminality, and absence of provider selection in caller input.
