# Analytics & BI capability — what it takes, verified

Date: 2026-12-02
Status: capability plan. Nothing here is claimed production-ready.
Companions: `PLATFORM-CAPABILITY-MODEL.md`, `PLATFORM-PRESSURE-TEST.md`, ADR-2026-12-02-05 (integration boundary) and ADR-2026-12-02-06 (the Platform is the product).

---

## 1. Two corrections to the mapping table

The business mapping is right in shape and wrong in two rows. Both matter because they are the blockers.

| Claim | Reality today |
| --- | --- |
| "Import Excel and CSV files → Loader and file ingestion" | **No file ingestion exists.** No CSV/XLSX parser in `services/loader` or `services/pipeline`, no `/import` or `/upload` route in the Gateway. This is the single most requested entry point and it is absent. |
| "Interactive dashboards → Custom Human Workbench" | Per ADR-2026-12-02-06 a dashboard is a **view spec** consumed by *any* client — Workbench, a customer app, or a BI tool. Tying it to the Workbench reproduces the dependency the ADR removes. |

## 2. What actually exists (verified)

| Capability | Evidence |
| --- | --- |
| Canonical entities (account, contact, deal, invoice, product, work, signal) | `packages/spine-schema`, `CanonicalSpineWriter` |
| KPI and goal evaluation | `packages/spine-schema/src/kpi-evaluator.ts`, `services/spine/src/goals-*`, `services/pipeline/src/goals/goal-evaluation-from-kpi.ts` |
| Business views in Postgres | `sql-migrations/087_neon_operational_business_views.sql` |
| Projection composition + resolvers | `packages/projection-engine` |
| View specifications as configuration | `config/fabric/views/{view.base, org.acme, user.analyst}.yaml` |
| Field mapping, versions, conflict gate | `sql-migrations/085_spine_mapping_plane.sql` |
| Tenant RLS design | `app.tenant_id` / `115_spine_tenant_context.sql` |
| Analytics endpoints (thin) | `GET /api/v1/analytics`, `/api/v1/analytics/records` |
| Connectors for CRM/finance | 191 curated, incl. Salesforce, HubSpot, Stripe, QuickBooks |

Not verified, and not to be claimed: Power BI or Tableau connectivity, analytical query performance at volume, and
dataset refresh under schedule.

## 3. The four contracts to add

Analytics is not a new engine. It is four contracts over what exists.

### 3.1 Dataset (semantic model)
```
dataset: sales
  grain: one row per order line
  entities: [order, order_line, product, account, region]
  joins:  order_line.order_id → order.id; product.sku → order_line.sku
  freshness: last_synced_at per source
```
Stored as configuration, versioned, tenant-scoped. Renders to SQL views for BI and to query plans for the API.

### 3.2 Metric contract (the missing published layer)
```
metric: revenue
  formula: sum(order_line.net_amount) where order.status != 'cancelled'
  grain: day | month
  dimensions: [region, segment, product_family, channel]
  version: 3   owner: finance   verified_against: [orders, invoices]
```
Today these live inside code (`neon-workbench.ts`). A BI tool cannot share "revenue" with a custom UI until it is a
versioned artefact with an owner and a version.

### 3.3 Query API
```
POST /api/v1/analytics/query
{ dataset, metrics:["revenue"], dimensions:["month","region"],
  filters:{ segment:["Enterprise"] }, limit:1000 }
→ { rows:[…], freshness:{…}, verification:"observed", lineage:{…} }
```
`/api/v1/analytics/records` exists as a thin read; it is not this contract. The response must carry freshness and
lineage or the dashboard cannot prove its numbers.

### 3.4 Refresh policy
```
refresh: { dataset: sales, mode: incremental, schedule: "0 2 * * *",
           sources: [hubspot, csv:orders], on_failure: "alert + keep last good" }
```
Scheduling primitives exist in the workflow services; a **view/dataset-bound** schedule and last-good retention do not.

## 4. Consumption paths (all three are the product)

| Path | Mechanism | Needs |
| --- | --- | --- |
| Power BI / Tableau | Postgres connection to governed views (`087`) with a **tenant-scoped read-only role** | role provisioning, RLS verification per tenant, connection sheet, refresh coordination |
| Custom web UI | `POST /analytics/query` + view spec | query API, view authoring |
| Human Workbench | view spec rendered by the existing client | view authoring |

Do not build BI connectors. A read-only Postgres role with RLS is the connector.

## 5. Acceptance gates — what "we support analytics" must mean

| Gate | How it is proven | Status |
| --- | --- | --- |
| File intake parses a real CSV and lands canonical rows | upload → parse → map → rows visible with a rejection report | **not built** |
| Metric contract is versioned and published | two clients read `revenue` v3 and get identical numbers | not built |
| Query API returns rows with freshness and lineage | one authenticated call per tenant, identical filters | not built |
| RLS holds across tenants | tenant A's role cannot read tenant B's rows, proven by query not by config | unverified |
| BI connection works | Power BI Desktop / Tableau connects with the read-only role, refreshes, and shows the same totals as the API | **manual gate — cannot be faked in CI** |
| Refresh runs and keeps last good | scheduled run succeeds, forced failure leaves previous data queryable | not built |
| Lineage answers "where did this number come from" | per-metric source list with sync times | not built |

Five of seven gates are build work; one is a live credential/role proof; one requires a human with Power BI Desktop.

## 6. Build order

1. **File intake** (CSV first, XLSX second) — unblocks this and two other archetypes.
2. **Metric contract + dataset spec** — the artefact both BI and custom UI consume.
3. **Query API with freshness and lineage.**
4. **Tenant read-only role + RLS proof** — the BI gate.
5. **View authoring** — so a customer can assemble the dashboard without us.
6. **Refresh binding + last-good.**

Steps 1–3 are the minimum that makes the dashboard deliverable with a custom UI; 4 makes Power BI/Tableau real; 5
makes it repeatable without engineering time; 6 makes it operational rather than a one-off export.

## 7. Commercial consequence, recorded not claimed

If steps 1–6 hold, a customer project produces reusable artefacts — a dataset spec, a metric pack, a view spec, a
connector mapping — which is what turns a services engagement into a Marketplace package. That claim is only true once
the acceptance gates in §5 pass; until then it is a plan.
