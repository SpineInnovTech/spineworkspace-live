# Connector Catalog Plan (from codebase)

**Source of truth:** `packages/connectors/src/catalog.ts`, `registry.ts`, `domain-master/`. This doc reflects the **current codebase** as the connector plan.

---

## 1. Three roles of the catalog

The connector catalog serves:

1. **Frontend discovery** — Integrations Hub and onboarding list connectors (name, domain, authType, departments, industries); filter by department/industry.
2. **Backend routing** — Loader resolves provider id to adapter via `getConnectorById(id)` for sync; tenants use catalog for list/authorize/callback/status.
3. **Domain intelligence** — Domain Masters use `getProvidersForDomain(domain)` from catalog (single source); Entity Mapping → Normalizer → Spine.

---

## 2. Current catalog: 50 connectors

**Location:** `packages/connectors/src/catalog.ts` — `CONNECTOR_CATALOG`.

**Schema per entry:** `id`, `name`, `domain`, `category`, `authType` (`"oauth"` | `"api_key"`), `class` (adapter constructor), optional `departments[]`, `industries[]`.

**Serializable API:** `getSerializableCatalog()` returns same 50 entries without `class`; used by `GET /api/v1/connectors/catalog` (tenants add `authReady` per id).

### Canonical 50 (by domain)

| Domain            | Count | Connector ids                                                       |
| ----------------- | ----- | ------------------------------------------------------------------- |
| **CRM**           | 6     | salesforce, hubspot, pipedrive, zoho-crm, freshsales, close         |
| **Support**       | 6     | zendesk, intercom, helpscout, front, freshdesk, kustomer            |
| **Communication** | 6     | slack, microsoft-teams, zoom, twilio, discord, whatsapp-business    |
| **Marketing**     | 6     | hubspot-marketing, braze, sendgrid, mailchimp, marketo, customer-io |
| **Finance**       | 6     | quickbooks, xero, freshbooks, chargebee, stripe, paddle             |
| **Analytics**     | 5     | google-analytics, amplitude, heap, mixpanel, metabase               |
| **Engineering**   | 5     | github, gitlab, bitbucket, jira, linear                             |
| **Productivity**  | 5     | notion, google-drive, dropbox, onedrive, airtable                   |
| **Commerce**      | 3     | shopify, woocommerce, bigcommerce                                   |
| **AI**            | 2     | openai, cohere                                                      |

**Auth:** Each entry has `authType`: `"oauth"` or `"api_key"` — see `catalog.ts` for per-connector value. OAuth-ready in tenants (authorize/callback wired) is a subset; catalog API returns `authReady` per id.

---

## 3. Implementation status (from code)

| Component            | Status                                                                                                                            | Location                                                                  |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Catalog**          | 50 entries, departments/industries                                                                                                | `packages/connectors/src/catalog.ts`                                      |
| **Catalog types**    | `ConnectorCatalogEntry`, `DEPARTMENTS`, `INDUSTRIES`                                                                              | `packages/connectors/src/catalog-types.ts`                                |
| **Registry**         | `getConnectorById`, `DOMAIN_CONNECTOR_MAP`, `validateRegistry()`                                                                  | `packages/connectors/src/registry.ts`                                     |
| **Accelerators**     | 5 accelerators; `required_connector_ids` validated against catalog                                                                | `registry.ts` → `ACCELERATOR_CATALOG`                                     |
| **MCP tools**        | 6 tools with `required_connector_ids`; validated                                                                                  | `registry.ts` → `MCP_TOOLS`                                               |
| **Domain masters**   | Catalog-driven via `getProvidersForDomain(domain)`                                                                                | `packages/connectors/src/domain-master/catalog-bridge.ts`, `domains/*.ts` |
| **Catalog API**      | `GET /api/v1/connectors/catalog` → tenants → `getSerializableCatalog()` + `authReady`                                             | `services/tenants`, Gateway                                               |
| **Frontend**         | Integrations Hub: catalog + department/industry filters; onboarding step 4: catalog-driven tools (Structured / Unstructured / AI) | `apps/web`                                                                |
| **Loader sync**      | Resolves adapter by `getConnectorById(provider)`; accepts `status === 'active' \|\| 'connected'`                                  | `services/loader`                                                         |
| **OAuth**            | Tenants: AUTH_URLS per provider; catalog-only ids get `authReady: false`                                                          | `services/tenants`                                                        |
| **Adapter contract** | Every catalog entry has a class with `testConnection()`, `getMetadata()`, `sync()`; capabilities.sync true where sync implemented | `placeholders.ts` (adapters), real connectors in respective folders       |

---

## 4. Connector implementations

- **Real implementations** (provider API wired): Salesforce, HubSpot, Zendesk, Intercom, Slack, Discord, Mailchimp, SendGrid, QuickBooks, Stripe, Google Analytics, Mixpanel, Jira, Linear, GitHub, Notion, Google Drive, Shopify, OpenAI — in `packages/connectors/src/{crm,support,communication,marketing,accounting,analytics,project-management,productivity,ecommerce,ai}/`.
- **Adapter implementations** (full contract: testConnection, getMetadata, sync; sync returns `{ entities: [] }` until provider API wired): remaining 31 in `packages/connectors/src/placeholders.ts` (BaseAdapterConnector). No stubs; all satisfy Loader and domain-master resolution.

---

## 5. Departments and industries (catalog coverage)

- **12 departments:** Sales, Marketing, RevOps, Customer Success, Support, Engineering, Product, Finance, Legal, HR, Supply Chain, Service Operations.
- **11 industries:** SaaS / Technology, Professional Services, Healthcare, Education, Manufacturing, Automotive, Retail / Commerce, Financial Services, Logistics, Media, Public Sector.

Catalog entries include optional `departments` and `industries` arrays for filtering in Integrations Hub and onboarding.

---

## 5a. Schema selector (onboarding)

The **schema selector** is the onboarding **Industry** (step 1) and **Department** (step 2) selection. It drives the tenant’s Spine schema and connector list:

| Step                     | UI                                                                     | Role                                                                  | Backend                                                                                     |
| ------------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **Step 1 — Industry**    | “What industry are you in?” (11 options)                               | **Resource Type** — vertical schema extension (entities + compliance) | `tenant_spine_config.industry`; `getSpineConfig(industry, domain)` for allowed entity types |
| **Step 2 — Departments** | “What departments do you work in?” (12 options, multi-select by group) | **Traits** — functional layer; shapes workspace modules and metrics   | `tenant_spine_config.domains`; step 4 connector list filtered by selected departments       |

**Location:** `apps/web/src/components/onboarding/onboarding-flow.tsx`.

**Alignment:**

- **Industry:** `INDUSTRIES` (11) uses `IndustryId` from `apps/web/src/components/spine/types.ts`; labels match catalog `INDUSTRIES` in `packages/connectors/src/catalog-types.ts`.
- **Department:** `DEPARTMENTS` (12) uses `DepartmentId` + `CTXEnum`; `DEPT_ID_TO_CATALOG_LABEL` maps to catalog department labels so **step 4 (Connect your tools)** filters the 50-connector catalog by selected departments only.
- **Step 4:** When catalog API is available, connectors are filtered by `catalogLabels = selectedDepts.map(d => DEPT_ID_TO_CATALOG_LABEL[d])`; only connectors whose `departments` intersect with `catalogLabels` are shown. Fallback lists use catalog ids (e.g. `hubspot`, `notion`, `openai`).

So the schema selector is **fully aligned** with the 12×11 model and the 50-connector catalog: industry + departments drive tenant Spine config and which connectors are offered in onboarding.

---

## 5b. Schema Router (adaptive schema)

The **Schema Router** resolves “which spine applies for this tenant” by merging **baseline** (industry × department) with **tenant-grown** state. It is the runtime that makes the adaptive schema work without a code deploy when the schema grows.

| Input            | Source                                                                                                      | Role                                                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Baseline**     | **Schema selector** (onboarding step 1 + 2) → `tenant_spine_config.industry`, `tenant_spine_config.domains` | `getSpineConfig(industry, domain)` → `entity_types`, `priority_fields` per department; 12×11 aligned.                                                                                    |
| **Tenant-grown** | Connector sync / pipeline                                                                                   | `spine_schema_registry` (tenant_id, entity_type, field_path); new entity types and fields from any of the **50 catalog connectors** (and future connectors) are picked up by the router. |

**Rule:** Resolved spine = baseline ∪ tenant-grown. Allowed entity types = `getAllowedEntityTypesForTenant(domains, industry)` ∪ entity types in `spine_schema_registry` for that tenant.

**Implementation:**

- **BFF / workflow** (`services/workflow/src/index.ts`): `getAllowedEntityTypesForTenant`, `getTenantGrownSchema`, `getAllowedEntityTypesForTenantWithGrowth`; `getReadiness` uses same merge (observed = `spine_schema_registry`, expected = baseline).
- **Pipeline / loader**: Writes via `record_spine_field_observation` so sync from any catalog connector grows `spine_schema_registry`.
- **Onboarding**: `initializeAdaptiveSpine` seeds baseline via `record_spine_field_observation`.

**Alignment with catalog and schema selector:**

- Baseline comes from the **schema selector** (industry + departments) and is stored in `tenant_spine_config`; same 12 departments and 11 industries as the connector catalog.
- Growth comes from **connector sync** — when a tenant connects tools from the 50-connector catalog (or step 4 adds more), the pipeline writes to `spine_schema_registry` and the Schema Router picks up new entity types/fields for dashboard, readiness, and Entity 360.

**Full doc:** [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md).

---

## 6. Live rollout target

The product target is not just a catalog of 50 ids.

The target is:

- **50 catalog connectors present**
- **50 connectors live with real connection**
- **50 connectors using the same runtime loading contract**

### Canonical loading contract for every live connector

For every connector that is considered live:

`Real connection -> Creamy load -> Delayed full load -> Delta load`

#### Meaning

- **Real connection**  
  Actual OAuth or API-key setup must succeed. No “intent only” connector is counted as live.
- **Creamy load**  
  Immediately after connection, load only a small, high-value, schema-shaped subset so the workspace becomes useful fast.
- **Delayed full load**  
  Run the broader historical backfill later, as a background job measured in days, not during the initial connection moment.
- **Delta load**  
  After the delayed full load, continue with incremental sync using timestamps, cursors, or provider-native delta mechanics.

### Explicit product rule

- A connector is **not live** if it only appears in the catalog.
- A connector is **not live** if the app captures intent but does not perform a real connection.
- A connector is **not live** if it connects but does not hydrate workspace data.
- A connector is **not live** if it bypasses the shared Flow A path.

To count as live, the connector must use:

`Connector -> Loader -> Pipeline/Normalizer -> Spine -> Workspace`

with the same hydration-first rule used everywhere else.

### Parallel input-source rule

Connector rollout should not happen in isolation.

The same coordinator pass must keep **webhooks**, **MCP**, and **accelerators** aligned so we do not build conflicting ingestion paths or truth boundaries.

Use `docs/architecture/INPUT_SOURCE_TOUCH_MAP.md` as the touch map for:

- connectors and scheduled sync
- webhooks and realtime ingress
- MCP and Flow C knowledge inputs
- accelerators and post-truth enrichment

---

## 7. Execution plan for 50 live connectors

The recommended production execution model is:

- **5 named parallel repo agents**
- **you act as coordinator for shared platform files**
- **each agent owns a department bundle with primary connector ownership**

This reduces merge conflicts and lets each agent work deeply inside a stable slice of the codebase.

> **Current code note:** `packages/connectors/src/catalog.ts` currently enumerates **52 connector ids**. The product language in several docs still says “50 connectors.” The split below covers the **current codebase as written** so work can be assigned cleanly right now.

### Shared control plane ownership

The coordinator should own the shared files that would otherwise conflict across all five agents:

- `services/tenants/src/index.ts`
- `services/tenants/src/context.ts`
- `services/loader/src/index.ts`
- `services/connector-sync/src/index.ts`
- `services/gateway/src/index.ts`
- Worker `wrangler.toml` files for shared bindings and secrets
- onboarding exposure and rollout-tracking docs

The five repo agents should avoid editing those shared control-plane files directly unless the coordinator explicitly assigns a narrow change.

### Per-connector acceptance contract

Every connector assigned to an agent must pass the same live contract:

1. appears in onboarding and workspace integrations
2. supports a **real connection flow**
3. stores tenant-bound connection state
4. updates schema from discovered connector metadata when needed
5. triggers **creamy** hydration immediately after connect
6. schedules **delayed full** background load
7. supports **delta** sync after full load
8. hydrates basic workspace data through Flow A
9. avoids app-level linking; linking remains later and data-driven
10. has provider-specific happy-path verification

### Agent split by department

Cross-department connectors should be assigned to **one primary owner only** so the same connector is not implemented twice.

#### Codex — Revenue departments

**Department bundle:** Sales + RevOps

**Primary connector ownership (11):**

- salesforce
- hubspot
- pipedrive
- freshsales
- close
- gmail
- quickbooks
- chargebee
- stripe
- google-analytics
- mixpanel

**Recommended order:**

1. salesforce
2. hubspot
3. stripe
4. gmail
5. quickbooks
6. pipedrive
7. chargebee
8. google-analytics
9. mixpanel
10. freshsales
11. close

**Latest verification snapshot (March 18, 2026):**

- Package-level implementation for all 11 owned connectors is verified in `@integratewise/connectors`.
- Verified connectors: `salesforce`, `hubspot`, `stripe`, `gmail`, `quickbooks`, `pipedrive`, `chargebee`, `google-analytics`, `mixpanel`, `freshsales`, `close`.
- Build passes: `pnpm --filter @integratewise/connectors build`.
- Tests pass: `pnpm --filter @integratewise/connectors test` (`25` passing).
- Coordinator follow-through is now focused on shared runtime wiring: catalog/index exports, delayed full cursor persistence in `services/connector-sync`, and live post-connect hydration proof.

#### Kimi — Customer Success + support departments

**Department bundle:** Customer Success + Support + Service Operations

**Primary connector ownership (9):**

- zoho-crm
- zendesk
- intercom
- helpscout
- front
- freshdesk
- kustomer
- whatsapp-business
- tableau

**Recommended order:**

1. zoho-crm
2. zendesk
3. intercom
4. tableau
5. helpscout
6. front
7. freshdesk
8. kustomer
9. whatsapp-business

**Latest verification snapshot (March 18, 2026):**

- Package-level implementation for all 9 owned connectors is verified in `@integratewise/connectors`.
- Verified connectors: `zoho-crm`, `zendesk`, `intercom`, `tableau`, `helpscout`, `front`, `freshdesk`, `kustomer`, `whatsapp-business`.
- Build passes: `pnpm --filter @integratewise/connectors build`.
- Tests pass: `pnpm --filter @integratewise/connectors test` (`18` passing).
- Runtime follow-through still depends on shared coordinator work in `services/tenants` for OAuth configuration and then live post-connect hydration proof.
- Canonical report: `CONNECTOR_CS_SUPPORT_REPORT.md`.

#### Cursor Composer — Marketing department

**Department bundle:** Marketing

**Primary connector ownership (9):**

- hubspot-marketing
- braze
- sendgrid
- mailchimp
- marketo
- customer-io
- heap
- airtable
- amplitude

**Recommended order:**

1. hubspot-marketing
2. mailchimp
3. sendgrid
4. braze
5. marketo
6. customer-io
7. heap
8. airtable
9. amplitude

**Latest verification snapshot (March 18, 2026):**

- Package-level implementation for all 9 owned connectors is verified in `@integratewise/connectors`.
- Verified connectors: `hubspot-marketing`, `braze`, `sendgrid`, `mailchimp`, `marketo`, `customer-io`, `amplitude`, `heap`, `airtable`.
- Build passes: `pnpm --filter @integratewise/connectors build`.
- Tests pass: `pnpm --filter @integratewise/connectors test` (`18` passing).
- Runtime follow-through still depends on shared coordinator work in `services/loader` and `services/tenants` so auth/config mapping and live post-connect hydration are completed end-to-end.
- Canonical report: `docs/CONNECTOR_MARKETING_IMPLEMENTATION_REPORT.md`.

#### Windsurf — Finance + operations departments

**Department bundle:** Finance + Legal + HR + Supply Chain

**Primary connector ownership (10):**

- xero
- freshbooks
- paddle
- metabase
- google-drive
- onedrive
- shopify
- woocommerce
- bigcommerce
- twilio

**Recommended order:**

1. xero
2. freshbooks
3. metabase
4. google-drive
5. shopify
6. paddle
7. woocommerce
8. bigcommerce
9. onedrive
10. twilio

**Latest verification snapshot (March 18, 2026):**

- Package-level implementation for all 10 owned connectors is verified in `@integratewise/connectors`.
- Verified connectors: `xero`, `freshbooks`, `metabase`, `google-drive`, `shopify`, `paddle`, `woocommerce`, `bigcommerce`, `onedrive`, `twilio`.
- Build passes: `pnpm --filter @integratewise/connectors build`.
- Tests pass: `pnpm --filter @integratewise/connectors test` (`18` passing).
- Coordinator fixes are already applied for top-level exports in `packages/connectors/src/index.ts` and safe empty-config test instantiation in `packages/connectors/src/support/freshdesk.ts`.
- Runtime follow-through still depends on shared coordinator work in `services/tenants` and live post-connect hydration proof.
- Canonical report: `CONNECTOR_IMPLEMENTATION_REPORT.md`.

#### Antigravity Claude 4.6 — Build departments

**Department bundle:** Product + Engineering

**Primary connector ownership (13):**

- slack
- microsoft-teams
- zoom
- discord
- github
- gitlab
- bitbucket
- jira
- linear
- notion
- dropbox
- openai
- cohere

**Recommended order:**

1. slack
2. github
3. jira
4. notion
5. linear
6. microsoft-teams
7. zoom
8. gitlab
9. bitbucket
10. discord
11. dropbox
12. openai
13. cohere

**Special note:** `openai` and `cohere` are real connectors, but they are capability connectors rather than Flow A workspace-hydration connectors. They still require real connection and live verification, but they do not drive the same creamy/full/delta data hydration contract as structured SaaS data connectors.

**Latest verification snapshot (March 18, 2026):**

- Package-level implementation for all 13 owned connectors is verified in `@integratewise/connectors`.
- Verified structured connectors: `slack`, `microsoft-teams`, `zoom`, `discord`, `github`, `gitlab`, `bitbucket`, `jira`, `linear`, `notion`, `dropbox`.
- Verified capability connectors: `openai`, `cohere`.
- Build passes: `pnpm --filter @integratewise/connectors build`.
- Tests pass: `pnpm --filter @integratewise/connectors test` (`18` passing).
- Catalog imports, top-level exports, and sync-registry wiring are present for the promoted connectors in `packages/connectors/src/catalog.ts`, `packages/connectors/src/index.ts`, and `packages/connectors/src/sync-adapters.ts`.
- No committed summary artifact is present for this bundle yet, so the current package state and this plan section are the source of truth.

### Department coverage note

The catalog currently maps connectors heavily to:

- Sales
- Marketing
- RevOps
- Customer Success
- Support
- Engineering
- Product
- Finance

The other departments — Legal, HR, Supply Chain, and Service Operations — currently rely on shared business-system connectors in the bundles above until more department-specific connectors are added.

### Parallel execution rhythm

Run the five named agents in repeated waves:

- **Wave 1:** first 4 priority connectors per agent
- **Wave 2:** next 4 connectors per agent
- **Wave 3:** remaining connectors per agent

At the end of each wave, the coordinator lands the shared platform updates needed for the new live connectors, then starts the next wave.

### Coordinator checkpoint after every wave

After each wave, the coordinator should verify:

- shared auth routes are wired where needed
- shared sync orchestration supports new providers
- onboarding and integrations hub expose the new live set correctly
- rollout matrix is updated for `catalog`, `real connection`, `creamy`, `full`, and `delta`
- no connector is marked live unless it has passed the live contract above

---

## 8. Per-connector live checklist

Before any connector is marked live, verify:

- catalog entry exists
- auth readiness exists
- real connection succeeds
- tenant binding succeeds
- webhook or polling prerequisites are configured when needed
- creamy load writes useful schema-shaped data
- delayed full load is scheduled, not immediate
- delta load works from saved sync state
- workspace shows first useful data without Entity 360 linking
- connector status exposes enough information for operations

---

## 9. Next steps (plan alignment)

- **Connector Domain → Spine Entity Mapping Matrix:** Map each connector’s entities to Spine entities for Entity 360 and cross-tool intelligence.
- **Live rollout:** Convert remaining placeholder adapters into real provider-backed connections in the 10-batch execution model above.
- **OAuth:** Wire additional providers in tenants (`AUTH_URLS`, `TOKEN_ENDPOINTS`) as needed until all OAuth catalog connectors are truly live.
- **Per-connector sync:** Implement provider API calls, delayed full backfill, and delta mechanics where currently absent.
- **Operational tracking:** Maintain a live matrix of `catalog present` vs `auth ready` vs `real connection ready` vs `creamy ready` vs `full ready` vs `delta ready`.

---

## 10. References

- **Enterprise inventory, profiles, onboarding:** [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md)
- **Architecture (catalog 50):** [ARCHITECTURE.md](ARCHITECTURE.md), [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md)
- **Schema Router (adaptive schema):** [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md) — baseline from schema selector, growth from connector sync.
- **Integrations support:** [INTEGRATIONS_SUPPORT.md](../INTEGRATIONS_SUPPORT.md)
- **Named agent prompts:** [CONNECTOR_AGENT_BRIEFS.md](CONNECTOR_AGENT_BRIEFS.md)
- **Plan (three roles, canonical list):** `.cursor/plans/expand_connectors_to_50_ca0c9690.plan.md` (reference only; this doc is the code-derived plan)
