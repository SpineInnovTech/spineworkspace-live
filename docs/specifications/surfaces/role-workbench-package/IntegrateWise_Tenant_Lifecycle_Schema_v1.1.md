# SpineWorkspace Tenant Lifecycle Schema v1.1

## Correction

The tenant lifecycle is only one axis. A complete tenant model also requires:

1. **Business Context** — durable organizational meaning and operating assumptions.
2. **Canonical SaaS Business Objects** — provider-neutral records such as Account, Contact, Opportunity, Subscription, Contract, Invoice, Case, Project, Task, Product, Usage, Decision and Risk.
3. **SaaS-Style Field Registry** — common envelope fields plus object-specific attributes, source ownership, synchronization and evidence rules.
4. **KPI Model** — definitions, targets, observations, dimensions, signals and evidence.

## Canonical state equation

```text
Tenant Operating State
= Lifecycle Stage
+ Readiness State
+ Health State
+ Commercial State
+ Business Context
+ KPI Position
+ Effective Capabilities
+ Continuity Position
```

## Business Context

Business Context includes the tenant's legal and operating identity, industry, business model, market, customer model, product portfolio, commercial model, financial calendar, operating regions, regulatory context, strategic priorities, objectives, initiatives, stakeholders, decision rights and KPI catalog.

The contextual Twin request uses an `active_context_bundle` containing:

- tenant and principal;
- lifecycle stage;
- selected business object;
- related Spine objects;
- selected evidence;
- role and policy projection;
- cognitive capabilities;
- tool capabilities;
- freshness status.

## Canonical business objects

The attached role workbooks have been consolidated into:

- **155 provider-neutral business object types**
- **2657 deduplicated entity-field definitions**
- **74 distinct field keys**

Departments remain role/projection metadata. They do not create separate canonical objects.

## KPI model

The KPI model separates:

```text
KPI Definition
→ Tenant / Object Target
→ Period Observation
→ Variance and Trend
→ KPI Signal
→ Twin Explanation / Proposal
→ Governance
→ Orchestrated Action
→ Reconciliation
```

Targets are tenant-owned. The catalog does not hard-code external benchmark claims.

## Workbook sheets added

- Business Context
- Business Object Catalog
- SaaS Field Registry
- KPI Catalog
- KPI Data Schema
- Lifecycle KPI Map
- KPI Calculation Example

## Machine-readable schemas

- `business-context.schema.json`
- `kpi.schema.json`
- `canonical-saas-record.schema.json`
