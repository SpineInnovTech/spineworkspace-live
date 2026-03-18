# Schema Discovery and 12×11 Model

**Purpose:** (1) Schema discovery is performed **using only** the concepts of **Traits** and **Resource Types** in a **1:Many combination**. (2) Canonical **12 Departments × 11 Industries** and codebase audit where this model lives.

**References:** [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md), [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md), [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md), [TREASURE_EXCAVATION_MICRO.md](TREASURE_EXCAVATION_MICRO.md).

---

## 1. Schema discovery: Traits and Resource Types only (1:Many)

Schema discovery in IntegrateWise is **based only** on **Traits** and **Resource Types** in a **1:Many** combination. **Resource Type** = canonical entity type (base shape); **Trait** = typed attribute/behaviour attached to a resource. One resource type has **many** traits. **Schema discovery** in practice means: **reading the schema of each connected tool or source** (Notion, Coda, Airtable, Google Sheets, HubSpot, Salesforce, etc.) and mapping it into the Spine and BYOT (Bring Your Own Template) flow. It is **not** the same as MuleSoft’s RAML **Traits** and **Resource Types**.

| Concept              | IntegrateWise                                                                                                                                                                                                                                                                                                          | MuleSoft (RAML)                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| **Schema discovery** | **Tool/source schema reading:** For each connector (Notion, HubSpot, Sheets, etc.), we read its tables/fields, infer types, and map to canonical Spine entities and BYOT templates. Includes mapping algorithm, confidence scoring, normalization rules, formula/rollup handling, discovery tables, and API endpoints. | N/A (RAML describes API contracts, not “discovery” of external tool schemas).           |
| **Resource Type**    | **Industry** — base entity vocabulary, compliance, vertical schema extension (e.g. Healthcare → Patient, Claim, Provider, HIPAA). One of **11 industries**.                                                                                                                                                            | **Resource Type** in RAML = reusable API resource pattern (URI, methods, body).         |
| **Trait**            | **Department** — functional behaviour layer: metrics, connectors, workspace modules (e.g. Sales → pipeline, deals, forecasting). One of **12 departments**.                                                                                                                                                            | **Trait** in RAML = reusable method/request/response behaviour (e.g. pagination, auth). |

**1:Many:** One Resource Type (e.g. account) has many Traits. In 12×11: Industry = Resource Type (1), Department = Trait (many). Discovery maps tool fields into **Resource Type + Trait** only.

So:

- **Schema discovery** = connector/tool schema reading and mapping into **Resource Type + Traits (1:Many)** only. Not MuleSoft RAML.
- **12×11 Adaptive Spine:** Resource Types (Industry) + Traits (Department); see [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md), [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md).

### Codebase audit: where Traits and Resource Types live

| Location                                              | What it defines / uses                                                                                                                                                                                |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **sql-migrations/003_signal_model.sql**               | **resource_type_registry**, **trait_definitions** (applicable*resource_types), **entity_traits** (resource_type, entity_id, trait_id, value*\*). 1:Many = one resource type → many traits per entity. |
| **packages/types/contracts.ts**                       | **ResourceTypeSchema**, **NormalizedResourceSchema** with `traits: z.array(...)` — one resource, many traits.                                                                                         |
| **services/normalizer/src/normalizer-accelerator.ts** | NA0 Schema Detector; **NA1 Canonical Transformer (Traits mapping)**. Pipeline uses Resource Type + Traits only.                                                                                       |
| **services/workflow/src/index.ts**                    | Industry = resource type; Department = trait (Spine config).                                                                                                                                          |
| **packages/connectors/src/catalog-types.ts**          | DEPARTMENTS (12), INDUSTRIES (11).                                                                                                                                                                    |
| **apps/web/src/components/spine/types.ts**            | DepartmentId (12), IndustryId (11).                                                                                                                                                                   |

**Single source of truth for 1:Many:** `resource_type_registry` + `trait_definitions` (SQL) and `NormalizedResourceSchema` (TS). Loader and Normalizer must map tool schemas into this model only.

---

## 2. Canonical 12 departments (functional)

Single source of truth for **12 departments** (horizontal axis; functional behaviour):

| #   | Department         | Code / ID (examples)           |
| --- | ------------------ | ------------------------------ |
| 1   | Sales              | SALES, CTX_SALES               |
| 2   | Marketing          | MARKETING, CTX_MARKETING       |
| 3   | RevOps             | REVOPS, CTX_REVOPS             |
| 4   | Customer Success   | CUSTOMER_SUCCESS, CTX_CS       |
| 5   | Support            | SUPPORT, CTX_SUPPORT           |
| 6   | Engineering        | ENGINEERING, CTX_TECH          |
| 7   | Product            | PRODUCT, CTX_PRODUCT           |
| 8   | Finance            | FINANCE, CTX_FINANCE           |
| 9   | Legal              | LEGAL, CTX_LEGAL               |
| 10  | HR                 | HR, CTX_HR                     |
| 11  | Supply Chain       | SUPPLY_CHAIN, CTX_SUPPLY_CHAIN |
| 12  | Service Operations | SERVICE_OPS, CTX_SERVICE_OPS   |

**Where defined in code:** `apps/web/src/components/spine/types.ts` (`DepartmentId`, `CTXEnum`), `packages/connectors/src/catalog-types.ts` (`DEPARTMENTS`). **SQL:** `sql-migrations/055_adaptive_spine_12x11_full.sql` (department schemas).

---

## 3. Canonical 11 industries (vertical schema extensions)

Single source of truth for **11 industries** (vertical axis; base schema / Resource Type):

| #   | Industry              | Code / ID (examples)  |
| --- | --------------------- | --------------------- |
| 1   | SaaS / Technology     | SAAS_TECH             |
| 2   | Professional Services | PROFESSIONAL_SERVICES |
| 3   | Healthcare            | HEALTHCARE            |
| 4   | Education             | EDUCATION             |
| 5   | Manufacturing         | MANUFACTURING         |
| 6   | Automotive            | AUTOMOTIVE            |
| 7   | Retail / Commerce     | RETAIL_COMMERCE       |
| 8   | Financial Services    | FINANCIAL_SERVICES    |
| 9   | Logistics             | LOGISTICS             |
| 10  | Media                 | MEDIA                 |
| 11  | Public Sector         | PUBLIC_SECTOR         |

**Where defined in code:** `apps/web/src/components/spine/types.ts` (`IndustryId`), `packages/connectors/src/catalog-types.ts` (`INDUSTRIES`). **SQL:** `sql-migrations/055_adaptive_spine_12x11_full.sql` (industry schemas).

---

## 4. 12×11 composition: Resource Types (Industry) + Traits (Department)

- **Industry** = **Resource Type** (base entity vocabulary, compliance, vertical connectors).
- **Department** = **Trait** (functional metrics, department connectors, workspace modules).

**Spine schema per tenant:** `f(Industry, Department)` — e.g. **Healthcare × Sales** = Sales pipeline/deals/forecasting + Healthcare entities (Patient, Provider, Claim, HIPAA).

**Doc references:**

- [DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md](DEPARTMENTS_INDUSTRIES_SPINE_MODEL.md) — 12×11 correction, Industry (Resource Type) + Department (Trait).
- [SPINE_AS_FOUNDATION_ARCHITECTURE.md](SPINE_AS_FOUNDATION_ARCHITECTURE.md) — § 12 Departments × 11 Industries, Composition: Resource Types + Traits.
- [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) — Connectors by department and industry; top-30 MVP; onboarding.

---

## 5. Schema discovery (tool reading) — what to implement

For **connector/tool schema discovery** (not MuleSoft RAML):

- **Read schema per tool:** Notion, Coda, Airtable, Google Sheets, HubSpot, Salesforce, etc. (tables, fields, types).
- **Mapping algorithm:** Tool field → Spine canonical field; confidence scoring; normalization rules; formula/rollup handling where applicable.
- **BYOT:** Bring Your Own Template — user-defined or discovered templates that drive extraction and Spine mapping.
- **Storage:** Discovery tables (e.g. discovered_schemas, field_mappings) and API endpoints for discovery and mapping CRUD.
- **Error handling:** Invalid or missing schema; fallback to defaults; audit for manual review.

Implementation lives in Loader, Normalizer, and connector adapters; see [ENTERPRISE_CONNECTOR_SPEC.md](ENTERPRISE_CONNECTOR_SPEC.md) and pipeline stages. **All discovered and mapped data targets the 12×11 Spine** (per tenant’s industry and departments).

---

_Schema discovery = tool/source schema reading and mapping. 12×11 = 12 Departments × 11 Industries with Resource Types (Industry) + Traits (Department). Not MuleSoft RAML Traits/Resource Types._
