# Authenticated Connector Marketplace and Spine Binding Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver one Connector Marketplace in which every installed connection is verified against the authenticated user, tenant, provider workspace, canonical Spine Connection, and compatible schema set before it can synchronize or activate capabilities.

**Architecture:** Keep catalog templates global and read-only, but move all installed-connection state behind Clerk-authenticated Gateway routes. Store bounded binding state in D1, send a verified binding envelope through connector ingestion, promote canonical Connection/Connector/Schema/SyncJob/TimelineEvent state through Pipeline, and make runtime projections fail closed unless the binding is operational.

**Tech Stack:** TypeScript, Next.js 16 App Router, React 18, Clerk, Cloudflare Workers/D1/Queues, Nango credential wall, Vitest, Node test runner, Tailwind CSS v4, `@integratewise/connectors`, `@integratewise/types`, `@integratewise/spine-entities`.

## Global Constraints

- Follow `docs/architecture/ARCHITECTURE_LOCK.md` and `docs/architecture/IMPLEMENTATION_CONTRACT_v1.1.md`.
- Clerk is the browser identity authority; no browser body or header may override the resolved user or tenant.
- D1 holds bounded binding/runtime state; Pipeline promotion is the sole canonical Spine writer.
- Provider secrets remain in the credential wall and never enter Spine entities, UI projections, logs, or Twin context.
- Catalog templates may be global; every installed connection must have user, tenant, provider workspace, canonical Spine Connection, and compatible schema bindings.
- A stale binding cannot synchronize, activate capabilities, populate Workbench projections, count as connected, or enter Twin context.
- `/marketplace` remains canonical and `/marketplace/spine` remains a redirect.
- Do not expose internal layer labels or make the Twin a marketplace destination.
- TypeScript/Node only in the product path.
- Preserve unrelated worktree changes and stage only files belonging to the current task.

---

### Task 1: Shared Binding Contract and Complete Catalog Schema Coverage

**Files:**

- Create: `packages/types/src/connector-binding.ts`
- Modify: `packages/types/src/index.ts`
- Create: `packages/connectors/src/schema-bindings.ts`
- Modify: `packages/connectors/src/catalog.ts`
- Modify: `packages/connectors/src/catalog-types.ts`
- Modify: `packages/connectors/src/registry.test.ts`

**Interfaces:**

- Produces: `ConnectorBindingStatus`, `ConnectorBindingEnvelope`, `ConnectorBindingReason`, `connectorBindingEnvelopeSchema`, and `isOperationalConnectorBinding` from `@integratewise/types`.
- Produces: `resolveConnectorSchemaEntities(connector)` from `@integratewise/connectors/catalog` so every serialized catalog entry has a non-empty canonical `supportedEntities` array.
- Consumes: existing `ConnectorCatalogEntry` and normalizer-compatible entity names.

- [ ] **Step 1: Add failing catalog tests**

Add these assertions to `packages/connectors/src/registry.test.ts`:

```ts
it("publishes at least one canonical schema entity for every connector", () => {
  for (const connector of getSerializableCatalog()) {
    expect(connector.supportedEntities?.length, connector.id).toBeGreaterThan(0);
  }
});

it("uses normalized lower-snake-case schema entity names", () => {
  for (const connector of getSerializableCatalog()) {
    for (const entity of connector.supportedEntities || []) {
      expect(entity).toMatch(/^[a-z][a-z0-9_]*$/);
    }
  }
});
```

- [ ] **Step 2: Run the connector tests and verify the coverage test fails**

Run: `pnpm --filter @integratewise/connectors test -- registry.test.ts`

Expected: FAIL because most catalog entries currently omit `supportedEntities`.

- [ ] **Step 3: Define the shared binding contract**

Create `packages/types/src/connector-binding.ts` with this public shape:

```ts
import { z } from "zod";

export const CONNECTOR_BINDING_STATUSES = [
  "available",
  "authenticating",
  "authenticated",
  "binding",
  "syncing",
  "operational",
  "stale",
  "error",
  "revoked",
  "expired",
] as const;

export type ConnectorBindingStatus = (typeof CONNECTOR_BINDING_STATUSES)[number];
export type ConnectorBindingReason =
  | "account_binding_missing"
  | "tenant_binding_missing"
  | "membership_mismatch"
  | "provider_workspace_missing"
  | "spine_connection_missing"
  | "spine_scope_mismatch"
  | "schema_binding_missing"
  | "schema_version_incompatible"
  | "credential_reference_invalid"
  | "initial_sync_failed";

export const connectorBindingEnvelopeSchema = z.object({
  user_id: z.string().min(1),
  tenant_id: z.string().min(1),
  connector_binding_id: z.string().min(1),
  connector_id: z.string().min(1),
  provider: z.string().min(1),
  provider_workspace_id: z.string().min(1),
  spine_connection_id: z.string().min(1),
  schema_id: z.string().min(1),
  schema_version: z.string().min(1),
  mapping_hash: z.string().min(1),
});

export type ConnectorBindingEnvelope = z.infer<typeof connectorBindingEnvelopeSchema>;

export function isOperationalConnectorBinding(status: ConnectorBindingStatus): boolean {
  return status === "operational";
}
```

Export it from `packages/types/src/index.ts`.

- [ ] **Step 4: Add deterministic schema coverage for every connector**

Create `packages/connectors/src/schema-bindings.ts` with an explicit category/domain mapping and an override seam:

```ts
import type { ConnectorCatalogEntry } from "./catalog-types";

const BY_CATEGORY: Record<string, readonly string[]> = {
  crm: ["account", "account_contact", "deal"],
  support: ["account", "account_contact", "ticket"],
  communication: ["engagement", "event", "internal_team_member"],
  marketing: ["campaign", "account_contact", "event"],
  analytics: ["account_metric", "event"],
  accounting: ["account", "subscription", "event"],
  billing: ["subscription", "event"],
  payments: ["account", "event"],
  ecommerce: ["account", "event"],
  logistics: ["account", "event", "task"],
  productivity: ["external_integration", "task", "event"],
  storage: ["external_integration", "event"],
  spreadsheet: ["external_integration", "account_metric"],
  docs: ["external_integration", "event"],
  project_management: ["external_integration", "task", "event"],
  source_control: ["external_integration", "task", "event"],
  database: ["external_integration", "event"],
  ai_model: ["account", "account_contact", "deal", "task"],
};

export function resolveConnectorSchemaEntities(
  connector: Pick<ConnectorCatalogEntry, "id" | "category" | "supportedEntities">
): string[] {
  const entities = connector.supportedEntities?.length
    ? connector.supportedEntities
    : BY_CATEGORY[connector.category];
  if (!entities?.length) throw new Error(`Missing schema mapping for connector ${connector.id}`);
  return [...new Set(entities.map((value) => value.trim().toLowerCase()))];
}
```

Make `getSerializableCatalog()` always call this resolver and change its return type so `supportedEntities: string[]` is required.

- [ ] **Step 5: Run connector tests and typechecks**

Run:

```bash
pnpm --filter @integratewise/connectors test -- registry.test.ts
pnpm --filter @integratewise/connectors build
pnpm --filter @integratewise/types typecheck
```

Expected: all pass.

- [ ] **Step 6: Commit the shared contract and catalog coverage**

```bash
git add packages/types/src/connector-binding.ts packages/types/src/index.ts packages/connectors/src/schema-bindings.ts packages/connectors/src/catalog.ts packages/connectors/src/catalog-types.ts packages/connectors/src/registry.test.ts
git commit -m "feat(connectors): define authenticated Spine binding contract"
```

---

### Task 2: Strict D1 Binding Tables and Repository Adapter

**Files:**

- Create: `services/tenants/migrations/0010_connector_bindings.sql`
- Create: `services/gateway/src/connector-bindings.ts`
- Create: `services/gateway/src/connector-bindings.test.ts`

**Interfaces:**

- Consumes: binding lifecycle types from `@integratewise/types`.
- Produces: `createConnectorBinding`, `getConnectorBinding`, `listConnectorBindings`, `transitionConnectorBinding`, `replaceConnectorSchemaBindings`, `getIngestionBindingEnvelope`, `getOperationalBindingEnvelope`, and `markBindingStale`.

- [ ] **Step 1: Write failing repository tests**

Create `services/gateway/src/connector-bindings.test.ts` with a small D1 fake and these cases:

```ts
it("creates a binding from server-resolved actor identity", async () => {
  const result = await createConnectorBinding(db, {
    actor: { userId: "user-a", tenantId: "tenant-a" },
    connectorId: "salesforce",
    providerConfigKey: "salesforce",
  });
  expect(result).toMatchObject({ userId: "user-a", tenantId: "tenant-a" });
});

it("never returns another user's binding", async () => {
  await expect(
    getConnectorBinding(db, "binding-a", {
      userId: "user-b",
      tenantId: "tenant-a",
    })
  ).rejects.toMatchObject({ code: "connector_binding_not_found" });
});

it("requires operational status and compatible schema evidence", async () => {
  await expect(
    getOperationalBindingEnvelope(db, "binding-a", actor, "account")
  ).rejects.toMatchObject({ code: "schema_binding_missing" });
});

it("allows a syncing binding only for the initial creamy phase", async () => {
  await expect(
    getIngestionBindingEnvelope(db, "binding-a", actor, "account", "creamy")
  ).resolves.toMatchObject({ connector_binding_id: "binding-a" });
  await expect(
    getIngestionBindingEnvelope(db, "binding-a", actor, "account", "delta")
  ).rejects.toMatchObject({ code: "connector_binding_not_operational" });
});
```

- [ ] **Step 2: Run the focused tests and verify they fail**

Run: `pnpm --filter @integratewise/gateway test -- connector-bindings.test.ts`

Expected: FAIL because the binding repository does not exist.

- [ ] **Step 3: Add the D1 migration**

Create `services/tenants/migrations/0010_connector_bindings.sql` with strict tables and indexes:

```sql
CREATE TABLE IF NOT EXISTS connector_bindings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  connector_id TEXT NOT NULL,
  provider_config_key TEXT NOT NULL,
  provider_workspace_id TEXT NOT NULL DEFAULT '',
  spine_connection_id TEXT NOT NULL,
  authorization_ref TEXT NOT NULL DEFAULT '',
  credential_provider TEXT NOT NULL DEFAULT 'nango',
  binding_status TEXT NOT NULL DEFAULT 'authenticating'
    CHECK (binding_status IN ('authenticating','authenticated','binding','syncing','operational','stale','error','revoked','expired')),
  stale_reason TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_validated_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_connector_binding_scope
  ON connector_bindings (tenant_id, user_id, connector_id, provider_workspace_id);
CREATE INDEX IF NOT EXISTS idx_connector_binding_actor
  ON connector_bindings (tenant_id, user_id, binding_status);

CREATE TABLE IF NOT EXISTS connector_schema_bindings (
  id TEXT PRIMARY KEY,
  connector_binding_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  spine_connection_id TEXT NOT NULL,
  schema_id TEXT NOT NULL,
  schema_version TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  mapping_hash TEXT NOT NULL,
  binding_status TEXT NOT NULL
    CHECK (binding_status IN ('binding','operational','stale','error')),
  stale_reason TEXT,
  validated_at TEXT NOT NULL,
  FOREIGN KEY (connector_binding_id) REFERENCES connector_bindings(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_connector_schema_version
  ON connector_schema_bindings (connector_binding_id, schema_id, schema_version);
CREATE INDEX IF NOT EXISTS idx_connector_schema_scope
  ON connector_schema_bindings (tenant_id, user_id, entity_type, binding_status);
```

- [ ] **Step 4: Implement the focused binding repository**

In `services/gateway/src/connector-bindings.ts`, define camel-case API records and keep SQL translation private. `createConnectorBinding` must generate both an opaque `cb_` binding ID and an opaque canonical `spn_conn_` Spine Connection ID inside the Gateway. Every read must include both `tenant_id` and `user_id`. `transitionConnectorBinding` must update only allowed lifecycle transitions. `getIngestionBindingEnvelope` may accept a `syncing` connector plus `binding` schema rows only for the initial `creamy` phase; delta, full, and webhook ingestion require `operational` on both rows. `getOperationalBindingEnvelope` is the strict runtime wrapper. Both functions validate the resulting envelope with `connectorBindingEnvelopeSchema.parse()`.

- [ ] **Step 5: Apply the migration to a local D1 database**

Run: `pnpm --dir services/tenants exec wrangler d1 migrations apply integratewise-spine-cache --local`

Expected: migration `0010_connector_bindings.sql` applies successfully.

- [ ] **Step 6: Run focused tests and Gateway typecheck**

Run:

```bash
pnpm --filter @integratewise/gateway test -- connector-bindings.test.ts
pnpm --filter @integratewise/gateway typecheck
```

Expected: all pass.

- [ ] **Step 7: Commit the binding store**

```bash
git add services/tenants/migrations/0010_connector_bindings.sql services/gateway/src/connector-bindings.ts services/gateway/src/connector-bindings.test.ts
git commit -m "feat(gateway): add account tenant connector binding store"
```

---

### Task 3: Authenticated Authorization, OAuth Callback, and Connection Lifecycle

**Files:**

- Modify: `services/gateway/src/integrations.ts`
- Modify: `services/gateway/src/lib/nango-client.ts`
- Create: `services/gateway/src/integrations.test.ts`

**Interfaces:**

- Consumes: binding repository functions from Task 2 and schema metadata from `getSerializableCatalog()`.
- Produces: authenticated list/authorize/status/repair/disconnect responses with `ConnectorBindingProjection` and an opaque Nango `connection_id` equal to the binding ID.

- [ ] **Step 1: Write failing integration-route tests**

Cover these behaviors in `services/gateway/src/integrations.test.ts`:

```ts
it("ignores spoofed user and tenant values in authorize JSON", async () => {
  const response = await routeIntegrationRequest(
    request({
      userId: "attacker",
      tenantId: "tenant-b",
    }),
    env,
    { userId: "user-a", tenantId: "tenant-a", role: "owner", permissions: [] }
  );
  expect(db.lastInsert.binds).toContain("user-a");
  expect(db.lastInsert.binds).toContain("tenant-a");
  expect(db.lastInsert.binds).not.toContain("attacker");
});

it("uses an opaque binding id for Nango rather than tenant:provider", async () => {
  const body = await authorize("salesforce");
  expect(body.connection_id).toMatch(/^cb_/);
  expect(body.connection_id).not.toContain("tenant-a:salesforce");
});

it("marks callback binding stale when provider workspace cannot be resolved", async () => {
  const response = await handleNangoCallback(callbackRequest, env);
  expect(response.status).toBe(302);
  expect(db.updatedStatus).toBe("stale");
  expect(db.staleReason).toBe("provider_workspace_missing");
});
```

- [ ] **Step 2: Run focused tests and verify they fail**

Run: `pnpm --filter @integratewise/gateway test -- integrations.test.ts`

Expected: FAIL because authorization still creates tenant-only `tenant_integrations` rows.

- [ ] **Step 3: Replace tenant/provider Nango IDs with opaque binding IDs**

Change `nangoConnectionId` to accept a binding ID only:

```ts
export function nangoConnectionId(bindingId: string): string {
  if (!/^cb_[A-Za-z0-9_-]+$/.test(bindingId)) throw new Error("Invalid connector binding ID");
  return bindingId;
}
```

`handleAuthorize` must create the binding from `auth.userId` and `auth.tenantId`, pass the binding ID to Nango, and return only that opaque ID.

- [ ] **Step 4: Make callback resolution fail closed**

Update `handleNangoCallback` to:

1. load `connector_bindings.id = connectionId`;
2. reject a provider mismatch;
3. verify live Nango credentials;
4. resolve `provider_workspace_id` from verified Nango metadata/provider data;
5. write only the opaque `authorization_ref`;
6. transition to `authenticated`, or to `stale` with `provider_workspace_missing`/`credential_reference_invalid`.

Do not parse tenant or user identity from the callback query string.

- [ ] **Step 5: Add actor-scoped list, status, repair, and disconnect behavior**

List and status queries must filter by both actor fields. Deterministic repair calls `replaceConnectorSchemaBindings`; ambiguous stale state returns `409` with `{ error: "reconnect_required", staleReason }`. Disconnect transitions the binding to `revoked` before deleting the provider credential.

- [ ] **Step 6: Run integration and security tests**

Run:

```bash
pnpm --filter @integratewise/gateway test -- integrations.test.ts security-hardening.test.ts gateway.test.ts
pnpm --filter @integratewise/gateway typecheck
```

Expected: all pass.

- [ ] **Step 7: Commit the authenticated lifecycle**

```bash
git add services/gateway/src/integrations.ts services/gateway/src/lib/nango-client.ts services/gateway/src/integrations.test.ts
git commit -m "feat(gateway): bind connector auth to account and tenant"
```

---

### Task 4: Schema Binding and Pipeline Fail-Closed Envelope

**Files:**

- Modify: `packages/types/src/pipeline-contracts.ts`
- Modify: `services/gateway/src/integrations.ts`
- Create: `services/pipeline/src/schema-binding.ts`
- Create: `services/pipeline/src/schema-binding.test.ts`
- Modify: `services/connector-sync/src/index.ts`
- Modify: `services/loader/src/index.ts`
- Modify: `services/webhook-ingress/src/index.ts`
- Create: `services/pipeline/src/connector-binding.ts`
- Create: `services/pipeline/src/connector-binding.test.ts`
- Modify: `services/pipeline/src/normalizer/types.ts`
- Modify: `services/pipeline/src/normalizer/index.ts`

**Interfaces:**

- Consumes: `ConnectorBindingEnvelope` and `connectorBindingEnvelopeSchema` from Task 1.
- Produces: `resolveConnectorSchemaSet(entityTypes)` from the Pipeline, connector-originated `SyncQueueMessage.connector_binding_id`, `PipelineQueueMessage.metadata.connector_binding`, and `validateConnectorBindingEnvelope(message, db)`.

- [ ] **Step 1: Write failing Pipeline validation tests**

Create `services/pipeline/src/connector-binding.test.ts`:

```ts
it("rejects connector ingestion without a binding envelope", async () => {
  await expect(validateConnectorBindingEnvelope(connectorMessage({}), db)).rejects.toMatchObject({
    reasonCode: "connector_binding_missing",
  });
});

it("rejects a binding whose tenant differs from the queue tenant", async () => {
  await expect(
    validateConnectorBindingEnvelope(
      connectorMessage({
        tenant_id: "tenant-b",
      }),
      db
    )
  ).rejects.toMatchObject({ reasonCode: "connector_binding_scope_mismatch" });
});

it("accepts only an operational binding with matching schema evidence", async () => {
  await expect(
    validateConnectorBindingEnvelope(validMessage, operationalDb)
  ).resolves.toMatchObject({ tenant_id: "tenant-a", user_id: "user-a" });
});

it("resolves real schema ids and versions for every requested entity", async () => {
  const result = await resolveConnectorSchemaSet(["account", "deal"]);
  expect(result).toEqual([
    expect.objectContaining({
      entityType: "account",
      schemaId: expect.any(String),
      version: expect.any(String),
    }),
    expect.objectContaining({
      entityType: "deal",
      schemaId: expect.any(String),
      version: expect.any(String),
    }),
  ]);
});
```

- [ ] **Step 2: Run focused Pipeline tests and verify failure**

Run: `pnpm --filter @integratewise/pipeline test -- connector-binding.test.ts`

Expected: FAIL because no envelope validator exists.

- [ ] **Step 3: Extend queue and normalizer contracts**

Add the binding identity to `SyncQueueMessage`:

```ts
user_id: string;
connector_binding_id: string;
```

Add this field to `PipelineQueueMessage.metadata`:

```ts
connector_binding?: ConnectorBindingEnvelope;
```

Add the same envelope to `NormalizeRequest`. Keep it optional at the type boundary only so internal/manual ingestion can continue; the validator must require it when `source_type` is `loader_creamy`, `loader_delta`, `loader_full`, or `webhook`.

- [ ] **Step 4: Resolve canonical schema identities inside Pipeline**

Implement `resolveConnectorSchemaSet(entityTypes)` in `services/pipeline/src/schema-binding.ts` using the existing `getSchemaInfo()` normalizer registry. Return `{ entityType, schemaId, version, mappingHash }` for every requested entity. Compute `mappingHash` as SHA-256 over stable JSON containing `schemaId`, `version`, and `requiredFields`. Reject the entire set with `schema_binding_missing` if any entity has no canonical schema ID.

After a verified OAuth callback, Gateway calls the internal Pipeline resolver with the catalog connector's `supportedEntities`, persists the result through `replaceConnectorSchemaBindings`, and transitions the binding from `authenticated` to `binding` to `syncing`. It marks the binding stale if resolution is incomplete.

- [ ] **Step 5: Propagate binding identity through sync and webhook producers**

Update the single `SyncQueueMessage` builder in `services/connector-sync/src/index.ts` to require `user_id` and `connector_binding_id`. The loader uses that binding ID to load the exact ingestion envelope before creating provider-record messages. Only the initial creamy phase may use a `syncing` connector with schema rows in `binding`; delta, full, and webhook paths require fully operational evidence.

Webhook registrations must store the opaque binding ID in governed registration metadata. `services/webhook-ingress/src/index.ts` resolves that exact binding; a webhook without a binding ID or with mismatched tenant/provider/workspace evidence is rejected before enqueueing.

Before loader or webhook code sends an external-provider message, resolve the binding from D1 and attach it as `metadata.connector_binding`. Do not build the envelope from request payload fields.

- [ ] **Step 6: Validate before normalization and quarantine invalid records**

Implement `validateConnectorBindingEnvelope` to:

- parse the envelope;
- compare message tenant/provider with the envelope;
- load the exact ingestion binding and schema row for the message phase;
- compare user, tenant, Spine Connection, schema version, and mapping hash;
- return the envelope on success;
- emit a stable quarantine reason and skip normalization on failure.

- [ ] **Step 7: Promote lifecycle evidence after initial sync**

When the first connector SyncJob completes with a promoted outcome, transition the D1 binding from `syncing` to `operational` and emit canonical Connection, Connector, Schema, SyncJob, and TimelineEvent promotion payloads through the existing Pipeline/Spine write path. On failure, mark `stale` with `initial_sync_failed`.

- [ ] **Step 8: Run producer, Pipeline, and type tests**

Run:

```bash
pnpm --filter @integratewise/pipeline test -- connector-binding.test.ts
pnpm --filter @integratewise/pipeline typecheck
pnpm --dir services/connector-sync exec tsc --noEmit
pnpm --dir services/loader exec tsc --noEmit
pnpm --filter integratewise-webhook-ingress typecheck
```

Expected: all pass.

- [ ] **Step 9: Commit the fail-closed ingestion path**

```bash
git add packages/types/src/pipeline-contracts.ts services/gateway/src/integrations.ts services/pipeline/src/schema-binding.ts services/pipeline/src/schema-binding.test.ts services/connector-sync/src/index.ts services/loader/src/index.ts services/webhook-ingress/src/index.ts services/pipeline/src/connector-binding.ts services/pipeline/src/connector-binding.test.ts services/pipeline/src/normalizer/types.ts services/pipeline/src/normalizer/index.ts
git commit -m "feat(pipeline): require verified connector binding envelopes"
```

---

### Task 5: Runtime Capability and Connected-Ecosystem Cutover

**Files:**

- Modify: `services/gateway/src/workbench-capabilities.ts`
- Modify: `services/gateway/src/workbench-capabilities.test.ts`
- Modify: `services/gateway/src/connected-ecosystem.ts`
- Modify: `services/gateway/src/connected-ecosystem.test.ts`

**Interfaces:**

- Consumes: operational binding and schema rows from Task 2.
- Produces: capability and connected-ecosystem evidence filtered by authenticated user + tenant and operational schema compatibility.

- [ ] **Step 1: Change tests to model strict binding evidence**

Replace `tenant_integrations` test fixtures with joined `connector_bindings` and `connector_schema_bindings` fixtures. Add:

```ts
it("excludes another user's operational connector in the same tenant", async () => {
  const response = await resolveFor({ tenantId: "tenant-a", userId: "user-a" }, [
    operationalBinding({ user_id: "user-b" }),
  ]);
  expect(response.capabilities).toEqual([]);
});

it("excludes stale and schema-incompatible bindings", async () => {
  const response = await resolveFor(actor, [
    binding({ binding_status: "stale" }),
    binding({ schema_status: "stale" }),
  ]);
  expect(response.capabilities).toEqual([]);
});
```

- [ ] **Step 2: Run focused tests and verify they fail**

Run: `pnpm --filter @integratewise/gateway test -- workbench-capabilities.test.ts connected-ecosystem.test.ts`

Expected: FAIL because runtime evidence still reads tenant-only `tenant_integrations`.

- [ ] **Step 3: Replace tenant-only integration reads**

Change `getTenantIntegrations(db, tenantId)` to `getOperationalConnectorBindings(db, actor)` and query both binding tables with:

```sql
WHERE cb.tenant_id = ?
  AND cb.user_id = ?
  AND cb.binding_status = 'operational'
  AND csb.binding_status = 'operational'
```

Keep raw connection and schema IDs internal. Public evidence returns provider and lifecycle health only.

- [ ] **Step 4: Treat provider-name configuration as restriction, not proof**

Continue using `tenant_spine_config.connected_connectors` only to restrict configured providers. Never activate a provider unless the strict operational binding join also succeeds.

- [ ] **Step 5: Run Gateway capability tests and typecheck**

Run:

```bash
pnpm --filter @integratewise/gateway test -- workbench-capabilities.test.ts connected-ecosystem.test.ts
pnpm --filter @integratewise/gateway typecheck
```

Expected: all pass.

- [ ] **Step 6: Commit the runtime cutover**

```bash
git add services/gateway/src/workbench-capabilities.ts services/gateway/src/workbench-capabilities.test.ts services/gateway/src/connected-ecosystem.ts services/gateway/src/connected-ecosystem.test.ts
git commit -m "feat(gateway): gate capabilities on operational Spine bindings"
```

---

### Task 6: Gateway-Owned Marketplace Projection and Legacy API Removal

**Files:**

- Modify: `services/gateway/src/integrations.ts`
- Modify: `services/gateway/src/index.ts`
- Modify: `apps/web/src/lib/marketplace/catalog-types.ts`
- Modify: `apps/web/src/lib/marketplace/catalog.ts`
- Modify: `apps/web/src/lib/marketplace/catalog.server.ts`
- Create: `apps/web/src/lib/marketplace/connection-state.ts`
- Create: `apps/web/src/lib/marketplace/connection-state.test.ts`
- Modify: `apps/web/src/app/marketplace/page.tsx`
- Modify: `apps/web/src/app/marketplace/spine/_components/spine-marketplace.tsx`
- Modify: `apps/web/src/app/api/marketplace/apps/route.ts`
- Modify: `apps/web/src/app/api/marketplace/activate/route.ts`
- Modify: `apps/web/src/app/api/marketplace/catalog/route.ts`
- Modify: `apps/web/src/app/api/marketplace/connections/route.ts`
- Modify: `apps/web/src/app/api/marketplace/onboarding-complete/route.ts`
- Delete: `apps/web/src/lib/spine/spine-store.server.ts`

**Interfaces:**

- Consumes: public catalog templates and authenticated Gateway binding projections.
- Produces: `MarketplaceConnector.connection?: ConnectorConnectionState` and a Gateway endpoint returning only the active account/tenant's connector state.

- [ ] **Step 1: Write failing marketplace state tests**

Create `connection-state.test.ts` with:

```ts
test("operational requires every readiness stage", () => {
  expect(toMarketplaceConnectionState(binding({ bindingStatus: "operational" }))).toMatchObject({
    state: "operational",
    canSync: true,
  });
});

test("stale never counts as connected", () => {
  const state = toMarketplaceConnectionState(
    binding({
      bindingStatus: "stale",
      staleReason: "schema_binding_missing",
    })
  );
  assert.equal(state.isConnected, false);
  assert.equal(state.action, "repair");
});
```

- [ ] **Step 2: Run web unit tests and verify failure**

Run: `pnpm --filter @integratewise/web test:unit`

Expected: FAIL because the connection-state module does not exist.

- [ ] **Step 3: Add the authenticated Marketplace projection**

Expose a Gateway read route that merges `getSerializableCatalog()` with `listConnectorBindings(db, actor)` and returns no credentials, authorization references, raw provider metadata, or cross-user state.

Extend the marketplace model with:

```ts
export interface ConnectorConnectionState {
  bindingId: string;
  state: ConnectorBindingStatus;
  staleReason?: ConnectorBindingReason;
  providerWorkspaceName?: string;
  spineBound: boolean;
  schemasValid: number;
  schemasTotal: number;
  lastSyncAt?: string;
  health: "healthy" | "pending" | "stale" | "error";
  isConnected: boolean;
  canSync: boolean;
  action: "connect" | "repair" | "reconnect" | "disconnect" | "none";
}
```

- [ ] **Step 4: Make the App Router page use Gateway state**

Keep the public catalog server-renderable, but load authenticated binding state through the existing Clerk-aware Gateway client. Move catalog registry and connection projection types into the marketplace modules so UI code no longer imports the store adapter. Remove the direct `spineStore` calls, Customer Zero defaults, and legacy IW package-install section from the page and every `/api/marketplace/*` route. Product activation remains onboarding behavior, not a connector package in the Integration Manager.

- [ ] **Step 5: Remove the authoritative legacy mutation**

Convert `/api/marketplace/activate`, `/connections`, and `/onboarding-complete` into authenticated Gateway compatibility adapters or return `410` with `{ error: "use_gateway_integration_route" }`. Return `410` from the legacy `/apps` package-install endpoint. Serve `/catalog` from code-owned connector metadata without connection state. Remove `MARKETPLACE_APP_FALLBACKS` and `mergeMarketplaceApps`, then delete `spine-store.server.ts` only after `rg -n 'spine-store.server|IW Continuity Bridge' apps/web/src/app/marketplace apps/web/src/lib/marketplace` returns no matches.

- [ ] **Step 6: Run web and no-Supabase checks**

Run:

```bash
pnpm --filter @integratewise/web test:unit
pnpm --filter @integratewise/web typecheck
pnpm --filter @integratewise/web check:no-supabase
```

Expected: all pass.

- [ ] **Step 7: Commit the Marketplace data-path cutover**

```bash
git add services/gateway/src/integrations.ts services/gateway/src/index.ts apps/web/src/lib/marketplace apps/web/src/app/marketplace apps/web/src/app/api/marketplace apps/web/src/lib/spine/spine-store.server.ts
git commit -m "feat(marketplace): use authenticated Gateway binding state"
```

---

### Task 7: Connector Marketplace Visual Design and UI Implementation

**Files:**

- Modify: `apps/web/src/app/marketplace/spine/_components/spine-marketplace.tsx`
- Create: `apps/web/src/app/marketplace/_components/connector-card.tsx`
- Create: `apps/web/src/app/marketplace/_components/connector-details.tsx`
- Create: `apps/web/src/app/marketplace/_components/binding-progress.tsx`
- Create: `apps/web/src/app/marketplace/_components/marketplace-filters.tsx`
- Modify: `apps/web/src/lib/marketplace/catalog.test.ts`
- Create: `apps/web/src/lib/marketplace/ui-state.test.ts`

**Interfaces:**

- Consumes: `MarketplaceConnector` and `ConnectorConnectionState` from Task 6.
- Produces: responsive Interaction Manager UI with Connect, Repair, Reconnect, and Disconnect actions routed exclusively through Gateway APIs.

- [ ] **Step 1: Generate and approve the complete visual concept**

Use the frontend-app-builder and imagegen skills to produce:

- the primary desktop catalog screen;
- the connector detail surface;
- an operational connector state;
- a stale/schema-mismatch state;
- the mobile catalog/detail layout.

The concept must preserve the existing Workbench design language, use real connector names and lifecycle copy, and show Authentication, Spine binding, Schema validation, Initial sync, and Operational readiness. Obtain user approval before coding.

- [ ] **Step 2: Extract implementation tokens from the approved concept**

Record the approved colors, typography, container widths, spacing, borders, radii, lifecycle colors, icon treatment, card anatomy, detail-surface dimensions, and responsive breakpoints in component-level constants or existing design tokens. Do not introduce a separate theme system.

- [ ] **Step 3: Write failing UI-state tests**

Cover filter behavior and action derivation:

```ts
test("stale schema state exposes Repair and not Connect", () => {
  assert.deepEqual(connectorActions(staleConnector("schema_binding_missing")), ["repair"]);
});

test("identity mismatch exposes Reconnect", () => {
  assert.deepEqual(connectorActions(staleConnector("membership_mismatch")), ["reconnect"]);
});
```

- [ ] **Step 4: Run web unit tests and verify failure**

Run: `pnpm --filter @integratewise/web test:unit`

Expected: FAIL because the action and component-state helpers do not exist.

- [ ] **Step 5: Split the current monolithic marketplace component**

Keep `SpineMarketplace` as the data/state coordinator. Move card, details, progress, and filters into the files listed above. Each component must consume typed props only and must not fetch D1, Nango, Supabase, or provider APIs.

- [ ] **Step 6: Implement all lifecycle and error states**

Render Available, Authenticating, Authenticated, Binding, Syncing, Operational, Stale, Error, Revoked, and Expired. For stale state, show the specific failed stage, a plain-language reason, and either Repair or Reconnect according to `ConnectorConnectionState.action`.

- [ ] **Step 7: Wire mutations through the Gateway client**

Connect, Repair, Reconnect, and Disconnect must use Clerk-authenticated Gateway routes. Disable controls during transition, preserve filter/search state, refresh only the affected connector projection, and surface structured errors inline.

- [ ] **Step 8: Verify in the browser at desktop and mobile sizes**

Start the web app, verify `/marketplace` at 1440×900 and 390Ø44844, and exercise:

1. catalog search and category/auth/state filters;
2. connector detail opening and closing;
3. Connect transition;
4. stale schema Repair;
5. identity mismatch Reconnect;
6. Operational details and Disconnect.

Capture the latest implementation screenshots. Use `view_image` on the approved concept and final screenshots and resolve every material mismatch before handoff.

- [ ] **Step 9: Run web verification**

Run:

```bash
pnpm --filter @integratewise/web test:unit
pnpm --filter @integratewise/web typecheck
pnpm --filter @integratewise/web check:no-supabase
pnpm --filter @integratewise/web build
```

Expected: all pass.

- [ ] **Step 10: Commit the marketplace UI**

```bash
git add apps/web/src/app/marketplace apps/web/src/lib/marketplace
git commit -m "feat(marketplace): show authenticated Spine binding lifecycle"
```

---

### Task 8: Legacy Migration, Cutover Gate, and Final Verification

**Files:**

- Create: `services/tenants/src/connector-binding-migration.ts`
- Create: `services/tenants/src/connector-binding-migration.test.ts`
- Modify: `services/gateway/src/runtime-wiring.ts`
- Modify: `services/gateway/src/runtime-wiring.test.ts`
- Create: `docs/operations/connector-binding-cutover.md`

**Interfaces:**

- Consumes: legacy `connectors`, `tenant_integrations`, tenant membership, catalog schema coverage, and strict binding repository.
- Produces: `classifyLegacyConnector(row, evidence): "migrate" | ConnectorBindingReason`, a dry-run report, a guarded migration action, and an operator cutover checklist.

- [ ] **Step 1: Write failing migration-classification tests**

```ts
it("migrates only a provable user tenant workspace binding", () => {
  expect(classifyLegacyConnector(validLegacyRow, validEvidence)).toBe("migrate");
});

it("marks a row without a resolvable user stale", () => {
  expect(classifyLegacyConnector({ ...validLegacyRow, created_by: null }, validEvidence)).toBe(
    "account_binding_missing"
  );
});

it("never assigns an ambiguous workspace", () => {
  expect(
    classifyLegacyConnector(validLegacyRow, { ...validEvidence, workspaces: ["a", "b"] })
  ).toBe("provider_workspace_missing");
});
```

- [ ] **Step 2: Run tenant tests and verify failure**

Run: `pnpm --filter @integratewise/tenants test -- connector-binding-migration.test.ts`

Expected: FAIL because the classifier does not exist.

- [ ] **Step 3: Implement dry-run-first migration**

The default command must produce counts and row IDs grouped by `migrate` or stale reason without writing. Require an explicit `--apply` flag for mutations. Insert only provable rows; insert ambiguous rows as stale; never change legacy credential ownership.

- [ ] **Step 4: Remove provider-name-only runtime fallback**

Update runtime wiring so `tenant_spine_config.connected_connectors` can restrict available providers but cannot create an active provider binding when strict binding evidence is absent.

- [ ] **Step 5: Write the production cutover runbook**

Document these exact gates in `docs/operations/connector-binding-cutover.md`:

1. backup/export legacy evidence;
2. apply D1 migration;
3. run migration dry run;
4. review all stale classifications;
5. run migration with `--apply`;
6. deploy Gateway and Pipeline validation;
7. confirm strict runtime reader metrics;
8. deploy Marketplace UI;
9. verify cross-user, cross-tenant, schema-mismatch, stale repair, and initial-sync paths;
10. keep legacy tables read-only until the rollback window closes.

- [ ] **Step 6: Run required pre-merge verification**

Run:

```bash
pnpm --filter @integratewise/connectors test
pnpm --filter @integratewise/gateway test
pnpm --filter @integratewise/pipeline test
pnpm --filter @integratewise/tenants test
pnpm --filter @integratewise/web test:unit
pnpm --filter @integratewise/web check:no-supabase
pnpm --filter @integratewise/web build
pnpm typecheck
```

Expected: all pass. If repository-wide lint still fails because `packages/contracts/node_modules/eslint/bin/eslint.js` is absent, record that existing infrastructure failure separately and run lint for every modified package that has a working ESLint installation.

- [ ] **Step 7: Run the migration dry run and inspect every classification**

Run the migration command without `--apply`. Expected: every legacy row is listed exactly once as `migrate` or with a stable stale reason; no write statement executes.

- [ ] **Step 8: Commit migration and cutover controls**

```bash
git add services/tenants/src/connector-binding-migration.ts services/tenants/src/connector-binding-migration.test.ts services/gateway/src/runtime-wiring.ts services/gateway/src/runtime-wiring.test.ts docs/operations/connector-binding-cutover.md
git commit -m "feat(connectors): add safe Spine binding migration and cutover"
```

- [ ] **Step 9: Perform the production-cutover checklist only with explicit deployment authorization**

Do not apply remote D1 migrations, migrate production rows, deploy, or revoke legacy runtime reads without the user's explicit deployment approval. Provide the dry-run report and all pre-merge verification results first.
