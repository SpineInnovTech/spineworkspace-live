# Capability-First Runtime Conformance

**Status:** Active
**Date:** 2026-09-14
**Authority:** Founder Canon v2 + Capability Resolution Inversion

---

## 1. Three proofs

All three begin **same semantic intent**:

```ts
{
  capability: "crm.account.update",
  subject: { type: "account", id: "acct_123" },
  input: { field: "status", value: "active" }
}
```

Caller must not know whether it eventually becomes:

- Host Salesforce tool
- Pipedream Salesforce action
- IW Salesforce REST adapter

| Proof                   | Transport               | What it proves                                                  |
| ----------------------- | ----------------------- | --------------------------------------------------------------- |
| **A — Host-controlled** | Host MCP/tool           | SpineWorkspace can use a capability it does not own              |
| **B — Managed**         | Pipedream               | Resolver can fall back to managed execution                     |
| **C — IW-native**       | Existing native adapter | Legacy/native execution still works behind the same abstraction |

---

## 2. Conformance gates

Make milestone pass only when all hold:

1. **Intent isolation** — App/Twin/Workflow supplies only semantic capability intent.
2. **Resolution precedence** — Resolver selects host → managed → iw-native in order.
3. **Authorization terminality** — Host authorization failure does NOT fall through.
4. **Governance enforcement** — All three proofs pass governance before execution.
5. **Transport independence** — Same semantic intent produces same governance contract regardless of transport.
6. **Evidence production** — All three proofs produce execution evidence.
7. **Reconciliation** — All three proofs reconcile back into Spine.
8. **Provider isolation** — Caller never imports provider SDK, never calls provider API directly.
9. **Connection custody** — Credential ownership stays with host/customer/provider, not Spine.
10. **Provenance recording** — Provider identity recorded in provenance, not in business contract.

---

## 3. Violation scan results

**265 files** contain direct provider references (salesforce, hubspot, pipedream, nango, pipedrive, freshsales, zoho).

### Classification summary

| Category      | Files  | Verdict         | Action                                                  |
| ------------- | ------ | --------------- | ------------------------------------------------------- |
| FIXTURE       | 64     | ✅ ALLOWED      | Test data — no action needed                            |
| CONNECTOR_PKG | 23     | ✅ ALLOWED      | Provider-specific adapters — these ARE the adapters     |
| INGESTION_SVC | 20     | ✅ ALLOWED      | Ingestion adapters — source-specific by design          |
| MCP_SVC       | 1      | ✅ ALLOWED      | MCP service adapter                                     |
| MCP_SERVER    | 2      | ✅ ALLOWED      | Host interface — must know providers to route           |
| API_INGESTION | 7      | ✅ ALLOWED      | Webhook/ingress routes — must know providers to receive |
| DOCS          | 1      | ✅ ALLOWED      | Documentation                                           |
| **UI**        | **23** | ❌ VIOLATION    | Must migrate to capability-aware rendering              |
| **PLATFORM**  | **9**  | ❌ VIOLATION    | Must migrate to capability metadata                     |
| **GATEWAY**   | **14** | ❌ VIOLATION    | Must route through capability resolver                  |
| **WORKFLOW**  | **3**  | ❌ VIOLATION    | Must express capability intents                         |
| **IDENTITY**  | **2**  | ❌ VIOLATION    | Must use capability-scoped permissions                  |
| **SPINE**     | **1**  | ❌ VIOLATION    | Must not reference providers in business context        |
| **OTHER**     | **91** | ⚠️ NEEDS REVIEW | See detailed backlog below                              |

### Allowed files (118 files) — no action

These files are in adapter/ingestion/fixture positions and ARE allowed to reference providers:

- `packages/connectors/src/crm/salesforce.ts` — IW-native adapter
- `services/loader/src/handlers/stripe.ts` — Ingestion handler
- `services/connector/src/lib/nango.ts` — Managed provider adapter
- `apps/web/app/api/webhooks/hubspot/route.ts` — Ingress route
- All `*.test.ts` and `fixtures.ts` files

---

## 4. Migration backlog

### Tier 1 — UI violations (23 files, ~200 refs)

These files render provider names/logos directly instead of through capability metadata.

| File                                                               | Refs | Fix                                    |
| ------------------------------------------------------------------ | ---- | -------------------------------------- |
| `apps/web/components/domain-views/bizops/connector-catalog-web.ts` | 12   | Replace with capability catalog lookup |
| `apps/web/components/l1/bizops/connector-catalog-web.ts`           | 12   | Same                                   |
| `apps/web/components/l1/bizops/integrations-view.tsx`              | 10   | Use capability metadata for display    |
| `apps/web/components/views/connector-marketplace.tsx`              | 12   | Use capability registry                |
| `apps/web/components/l1/domain-types.ts`                           | 10   | Abstract provider-specific types       |
| `apps/web/components/landing/features.tsx`                         | 2    | Use generic capability examples        |
| `apps/web/components/landing/hero.tsx`                             | 1    | Same                                   |
| `apps/web/components/landing/trusted-by.tsx`                       | 3    | Same                                   |
| `apps/web/components/projections/canvas-surface.tsx`               | 1    | Use capability metadata                |
| ... and14 more files                                               | ~30  | Similar pattern                        |

**Pattern:** Replace `salesforce`/`hubspot` string literals with capability metadata lookups from `packages/capability/src/catalog.ts`.

### Tier 2 — Gateway violations (14 files, ~150 refs)

These files in `services/gateway/` route or wire providers directly.

| File                                             | Refs | Fix                               |
| ------------------------------------------------ | ---- | --------------------------------- |
| `services/gateway/src/index.ts`                  | 24   | Route through capability resolver |
| `services/gateway/src/integrations.ts`           | 22   | Use capability catalog            |
| `services/gateway/src/onboarding.ts`             | 17   | Capability-scoped onboarding      |
| `services/gateway/src/workbench-capabilities.ts` | 18   | Use capability metadata           |
| `services/gateway/src/runtime-wiring.ts`         | 12   | Abstract to capability intents    |
| `services/gateway/src/spine-schema.ts`           | 13   | Remove provider-specific schema   |
| `services/gateway/src/workspace-spine.ts`        | 11   | Use capability references         |
| ... and7 more files                              | ~35  | Similar pattern                   |

**Pattern:** Replace direct provider routing with `resolveCapability()` calls.

### Tier 3 — Platform violations (9 files, ~45 refs)

These files in `apps/platform/` hardcode provider references.

| File                                                 | Refs | Fix                       |
| ---------------------------------------------------- | ---- | ------------------------- |
| `apps/platform/lib/data.ts`                          | 11   | Use capability catalog    |
| `apps/platform/lib/env.ts`                           | 11   | Abstract provider config  |
| `apps/platform/lib/connector-logos.ts`               | 6    | Use capability metadata   |
| `apps/platform/lib/connector-manager.ts`             | 3    | Route through resolver    |
| `apps/platform/lib/vercel-marketplace-projection.ts` | 8    | Use capability references |
| ... and4 more files                                  | ~6   | Similar pattern           |

**Pattern:** Replace hardcoded provider lists with capability catalog queries.

### Tier 4 — OTHER violations (91 files, needs individual review)

These files need individual classification. Key suspects:

| File                                                              | Refs | Likely verdict                                          |
| ----------------------------------------------------------------- | ---- | ------------------------------------------------------- |
| `packages/spine-schema/src/kpi.ts`                                | 42   | ⚠️ VIOLATION — KPIs reference providers in data_sources |
| `packages/types/src/unified-connector-registry.ts`                | 15   | ⚠️ REVIEW — may be allowed if it's the registry         |
| `packages/api/src/webhooks.ts`                                    | 26   | ⚠️ VIOLATION — API layer references providers           |
| `packages/api/src/index.ts`                                       | 24   | ⚠️ VIOLATION — API layer references providers           |
| `packages/webhooks/src/worker.ts`                                 | 25   | ⚠️ REVIEW — webhook worker must know providers          |
| `services/tenants/src/oauth-configs.ts`                           | 22   | ✅ ALLOWED — OAuth config is provider-specific          |
| `services/webhook-ingress/src/index.ts`                           | 26   | ✅ ALLOWED — Ingress must know providers                |
| `services/workflow/src/index.ts`                                  | 13   | ❌ VIOLATION — Workflow must use capability intents     |
| `services/task-management/src/templates.ts`                       | 9    | ❌ VIOLATION — Templates must use capability intents    |
| `packages/omni-router/src/executors/salesforce.ts`                | 15   | ✅ ALLOWED — Executor is adapter                        |
| `packages/omni-router/src/connector-registrations.ts`             | 12   | ✅ ALLOWED — Registration is adapter                    |
| `packages/projection-engine/src/resolvers/capability-resolver.ts` | 19   | ✅ ALLOWED — Resolver needs provider info               |
| `packages/capability/src/catalog.ts`                              | 16   | ✅ ALLOWED — Catalog is the registry                    |

---

## 5. Execution plan

### Phase 1: Proofs (current)

- [ ] Proof A: Host-controlled execution through resolver
- [ ] Proof B: Managed (Pipedream) execution through resolver
- [ ] Proof C: IW-native execution through resolver
- [ ] All three produce evidence and reconcile

### Phase 2: UI migration (Tier 1)

- [ ] Create capability metadata provider in `packages/capability/src/catalog.ts`
- [ ] Replace23 UI files to use capability metadata instead of provider strings

### Phase 3: Gateway migration (Tier 2)

- [ ] Route gateway through capability resolver
- [ ] Abstract14 gateway files

### Phase 4: Platform migration (Tier 3)

- [ ] Replace platform hardcoded provider lists with capability catalog

### Phase 5: OTHER review (Tier 4)

- [ ] Classify91 remaining files
- [ ] Fix violations, allow adapters

### Phase 6: Enforcement

- [ ] Add lint rule: no provider imports outside `packages/connectors/`, `services/connector/`, `services/loader/`, `services/pipeline/`, `services/connector-sync/`, `services/mcp-connector/`, `services/mcp-pool/`, `apps/mcp-servers/`
- [ ] Add CI check: grep for provider references in UI/workflow/spine paths

---

## 6. Invariant

No app or service directly chooses Salesforce, HubSpot, Pipedream, Nango, MCP transport, or provider SDK.

Instead:

```
App / Twin / Workflow
        ↓
CapabilityIntent
        ↓
Capability Resolver
        ↓
Governance
        ↓
Execution binding
        ↓
Source
```

Connection custody remains with host, customer, managed provider, or exceptional IW-native adapter.

Spine is transport-agnostic: provider identity is recorded in provenance, provider implementation must not determine business contract.
