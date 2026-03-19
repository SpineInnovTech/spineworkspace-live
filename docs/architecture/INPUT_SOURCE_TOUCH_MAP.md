# Input Source Touch Map

This is the coordinator map for building **all product input sources in parallel** so we keep one clear answer to:

- what can write into the product
- which service owns that path
- where adaptive schema binding must happen
- which paths may update the Spine versus Knowledge only

---

## 1. Canonical input-source lanes

### 1. Connectors / scheduled sync

**Purpose:** Structured product data from connected SaaS tools.

**Primary flow:**

`Tenants auth -> Connector -> Connector Sync -> Loader -> 8-stage pipeline -> Normalizer -> Spine -> Workspace`

**Primary files:**

- `services/tenants/src/index.ts`
- `services/connector/src/index.ts`
- `services/connector-sync/src/index.ts`
- `services/loader/src/index.ts`
- `services/loader/src/pipeline.ts`
- `services/loader/src/pipeline-stages.ts`
- `services/normalizer/src/index.ts`
- `services/spine-v2/src/index.ts`

**Write boundary:** May write structured truth to the Spine through Flow A.

**Schema rule:** Connector payloads must bind to the resolved tenant schema before extraction and write.

### 2. Webhooks / external events

**Purpose:** Realtime provider events and external product triggers.

**Primary flow:**

`Gateway -> Webhook Ingress -> Loader -> 8-stage pipeline -> Normalizer -> Spine`

**Primary files:**

- `services/gateway/src/index.ts`
- `services/webhook-ingress/src/index.ts`
- `services/loader/src/index.ts`
- `services/loader/src/handlers/`
- `packages/webhooks/`

**Write boundary:** May write structured truth to the Spine through Flow A.

**Schema rule:** Webhooks must resolve tenant + provider + canonical entity type before Loader extraction.

### 3. MCP / Flow C inputs

**Purpose:** AI tool calls, session capture, session memory, and knowledge-first interactions.

**Primary flow:**

`Gateway -> Connector -> MCP Connector -> Knowledge`

**Primary files:**

- `services/gateway/src/index.ts`
- `services/connector/src/index.ts`
- `services/mcp-connector/src/index.ts`
- `services/knowledge/src/`

**Write boundary:** Knowledge-first only. No direct Spine truth write from Flow C.

**Schema rule:** MCP may reference tenant schema for context, but must not create base truth rows directly.

### 4. Accelerators / intelligence enrichers

**Purpose:** Derived signals, schema-aware enrichment, and post-ingestion intelligence.

**Primary flow:**

`Spine / Knowledge -> Intelligence -> Accelerators -> signals / proposals / enrichments`

**Primary files:**

- `packages/accelerators/src/registry.ts`
- `packages/accelerators/src/packs/`
- `services/intelligence/src/index.ts`
- `services/think/src/`
- `services/normalizer/src/normalizer-accelerator.ts`

**Write boundary:** May create signals, situations, or derived enrichments. Base truth should still come from Flow A/B writes, not from accelerator shortcuts.

**Schema rule:** Accelerators should consume resolved schema and observed tenant data, not hardcode connector-specific truth linkage in the app layer.

---

## 2. Shared adaptive-schema touchpoints

These are the shared places where all lanes must stay aligned.

### 1. Baseline schema

**Owner:** Workflow / onboarding

**Files:**

- `services/workflow/src/index.ts`
- `services/workflow/src/tenant-spine-config.ts`

**Rule:** Industry + department selections establish the initial tenant spine.

### 2. Schema growth

**Owner:** Spine write path

**Files:**

- `services/spine-v2/src/index.ts`
- `sql-migrations/035_spine_adaptive_registry.sql`

**Rule:** New observed fields and entity types are recorded into `spine_schema_registry`, then picked up by the router.

### 3. Loader binding

**Owner:** Connector / webhook ingestion

**Files:**

- `packages/types/src/adaptive-schema.ts`
- `services/loader/src/index.ts`
- `services/loader/src/pipeline.ts`
- `services/loader/src/pipeline-stages.ts`

**Rule:** Loader must resolve the tenant's adaptive schema first, then keep only schema-allowed
entity types and canonical fields through the 8-stage path before routing to Normalizer.

### 4. Normalizer binding

**Owner:** Canonical mapping and write preparation

**Files:**

- `packages/types/src/adaptive-schema.ts`
- `services/normalizer/src/index.ts`
- `services/normalizer/src/normalize.ts`
- `services/normalizer/src/normalizer-accelerator.ts`
- `services/workflow/src/index.ts`

**Rule:** Normalizer must use the same resolved schema as Loader, prune non-schema fields before
Spine write, and expose the resolved field map back to the workspace via tenant-config.

---

## 3. Coordinator ownership

These files should stay coordinator-owned because they are shared across parallel lanes:

- `services/tenants/src/index.ts`
- `services/gateway/src/index.ts`
- `services/connector/src/index.ts`
- `services/connector-sync/src/index.ts`
- `services/loader/src/index.ts`
- `services/loader/src/pipeline.ts`
- `services/loader/src/pipeline-stages.ts`
- `services/normalizer/src/index.ts`
- `services/normalizer/src/normalizer-accelerator.ts`
- shared rollout docs in `docs/architecture/`

---

## 4. Practical build order

To keep the product coherent while multiple agents work in parallel:

1. **Connectors** — real connection + creamy/full/delta contract
2. **Webhooks** — provider event ingress into the same Loader path
3. **Adaptive schema binding** — resolved schema gates Loader + Normalizer
4. **MCP** — knowledge-first inputs with no direct truth writes
5. **Accelerators** — enrichment and intelligence on top of hydrated truth

That keeps the product honest:

- connectors and webhooks hydrate truth
- MCP hydrates knowledge
- accelerators enrich after truth exists
