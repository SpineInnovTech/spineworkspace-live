# Platform capability model — what makes any request deliverable

Date: 2026-12-02
Status: capability model + gap register. No runtime change.
Read with ADR-2026-12-02-01 (integration boundary) and ADR-2026-12-02-02 (the Platform is the product).

---

## 1. The claim to be able to make

Any customer request — "an analytics dashboard over Excel and our CRM", "unify support and billing into one customer
view", "approve refunds automatically but safely" — must decompose into **eight primitives**. If every primitive is a
contract plus configuration, the request is a delivery, not a project. The moment a request needs new code inside the
Platform, that is a **platform defect**, not a customer requirement.

## 2. The eight primitives

| # | Primitive | The question it answers | Today | Weakness if thin |
| --- | --- | --- | --- | --- |
| 1 | **Intake** | where does data enter? | 191 curated connectors, 94 registered MCP servers, webhook/host ingestion | **no file intake (Excel/CSV)**; a customer with a spreadsheet cannot start |
| 2 | **Understand** | what is this data? | schema AI, classification, entity resolution | inference without a reviewed mapping produces plausible-but-wrong entities |
| 3 | **Map** | how does a source field become canonical? | `085` mapping plane, versions, activations, conflict gate | mapping review is designed, not built; customers cannot self-serve a new source |
| 4 | **Model** | what is a customer, a deal, revenue, churn? | canonical entities, goals, KPI evaluation | metric definitions are internal; no versioned, published metric contract |
| 5 | **Project** | what does a role see? | projection engine, view specs as YAML (`config/fabric/views`), RLS | **no authoring** — a third party cannot create a view unaided |
| 6 | **Act** | what may happen, and who approves it? | capability registry, governance, Hermes, readback, reconciliation | execution breadth is narrow; most capabilities stop at "resolved" |
| 7 | **Prove** | why is this number true? | intake receipts, timeline, evidence refs, entity versions | **no view-level lineage**; a dashboard cannot cite its sources per tile |
| 8 | **Serve** | how do consumers reach it? | Gateway API, SDK, 29 public MCP tools, session + handoff, Neon views | BI access lacks a tenant-scoped read-only credential; handoff credential transport open |

## 3. The delivery template

A request is delivered by producing six artefacts, all configuration:

1. **Intake config** — which sources, which auth class, which schedule.
2. **Mapping** — fields to canonical entities, ambiguity and conflict policy.
3. **Metric definitions** — names, formulas, grain, ownership, version.
4. **View spec** — entities, metrics, filters, grouping, layout, roles.
5. **Capability bindings** — what the view can invoke, and which approvals gate it.
6. **Acceptance evidence** — observed counts, reconciliation, freshness, and the acceptance record.

If any of the six requires code, the primitives are incomplete. That is the robustness test.

## 4. Three archetypes, to find the build order

| Archetype | Primitives stressed | Where it breaks today |
| --- | --- | --- |
| Analytics dashboard over Excel + CRM (Power BI/custom) | 1 file intake, 3 mapping, 4 metrics, 5 view, 8 BI/serve | no file intake, no published metric contract, no tenant read-only credential |
| Unified customer 360 across CRM + support + billing | 1, 2, 3, 4 (identity resolution), 5 | entity resolution exists; cross-source identity review UI does not |
| Governed automation ("refund under £200 may execute") | 4, 6, 7 | capability coverage thin; execution evidence exists only on the Hermes path |

## 5. Gap register, ranked

| Rank | Gap | Why it blocks the claim | Size |
| --- | --- | --- | --- |
| 1 | **File intake** (CSV/XLSX → R2 → parse → mapping) | excludes the most common first customer; no route exists today | moderate |
| 2 | **Published metric contract** (versioned definitions, documented) | BI tools and custom UIs cannot share "revenue" without it; today it's internal code | small |
| 3 | **View authoring** (produce the YAML without a developer) | a view spec is the product's UI contract; hand-authoring does not scale | moderate |
| 4 | **Tenant-scoped read-only DB credential + RLS verification** | Power BI/Tableau cannot connect safely; RLS exists in migrations but is unproven per tenant | small–moderate |
| 5 | **View-level lineage** | "where did this number come from" is the differentiator; record-level only today | small |
| 6 | **Capability coverage and execution breadth** | a view that cannot act is a report; execution is the moat | large, continuous |
| 7 | **Mapping review UI** | customers cannot onboard a new source themselves | moderate |

## 6. Non-negotiables

1. **Tenant isolation** on every primitive — the tenant is the root partition, never a filter applied late.
2. **Versioned contracts** — a UI, a BI tool or an MCP host must be able to depend on a version and not break silently.
3. **No forked code per customer** — customisation is configuration; a customer-specific branch is a defect.
4. **No authority in a UI** — identity, authorisation, truth and execution stay server-side.
5. **Provenance is part of the answer**, not a separate screen: every metric carries its sources, observation time and
   verification level.

## 7. How this gets measured

For each of the three archetypes, run the same test: deliver it end to end with Customer Zero using only artefacts
1–6, and record which artefact needed a code change. The count of code changes per archetype is the Platform's
robustness score. Today it is: archetype 1 → 3 (intake, metrics, BI credential); archetype 2 → 1 (identity review UI);
archetype 3 → 1 (capability breadth).
