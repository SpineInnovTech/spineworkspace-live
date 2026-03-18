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

## 6. Next steps (plan alignment)

- **Connector Domain → Spine Entity Mapping Matrix:** Map each connector’s entities to Spine entities for Entity360 and cross-tool intelligence.
- **Phase 2 expansion:** Add connectors for Legal, HR, Supply Chain, Service Ops, Healthcare, Education, Manufacturing, Automotive, Logistics, Public Sector → target ~60–70 for full 12×11 coverage.
- **OAuth:** Wire additional providers in tenants (AUTH_URLS, TOKEN_ENDPOINTS) as needed; catalog already lists all 50.
- **Per-connector sync:** Implement provider API calls in adapter `sync()` where currently returning empty; webhooks per provider where supported.

---

## 7. References

- **Enterprise inventory, profiles, onboarding:** [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md)
- **Architecture (catalog 50):** [ARCHITECTURE.md](ARCHITECTURE.md), [PRODUCT_ARCHITECTURE_FROM_CODE.md](PRODUCT_ARCHITECTURE_FROM_CODE.md)
- **Schema Router (adaptive schema):** [SPINE_SCHEMA_GROWTH_AND_ROUTER.md](SPINE_SCHEMA_GROWTH_AND_ROUTER.md) — baseline from schema selector, growth from connector sync.
- **Integrations support:** [INTEGRATIONS_SUPPORT.md](../INTEGRATIONS_SUPPORT.md)
- **Plan (three roles, canonical list):** `.cursor/plans/expand_connectors_to_50_ca0c9690.plan.md` (reference only; this doc is the code-derived plan)
