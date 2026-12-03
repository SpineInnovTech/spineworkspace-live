# Platform pressure test — ten customer scenarios

Date: 2026-12-02
Method: each scenario is decomposed into the eight primitives from `docs/architecture/PLATFORM-CAPABILITY-MODEL.md`, then
scored by **how many artefacts would need a code change** to deliver it. A verdict is only `deliverable` when the count
is 0.

Every verdict cites what was read in this repository during the session. Where a claim needs a live probe that was not
run, the row says `unverified` — that is a finding, not a footnote.

---

## Scoring key

| Verdict | Meaning |
| --- | --- |
| **Deliverable** | configuration only; primitives complete for this case |
| **Partial** | one primitive needs code; the rest is configuration |
| **Blocked** | two or more primitives need code, or a hard dependency is absent |

## The ten scenarios

### 1. Sales/revenue/product analytics dashboard over Excel + CRM
Power BI, Tableau or a custom web dashboard; KPIs for revenue, pipeline, churn, adoption; filters by region/segment.
Primitives: intake, map, model, project, serve.
**Blocked (3).** No CSV/XLSX intake route exists (`services/loader`, `services/pipeline` contain no parser; no `/import`
endpoint in the Gateway). Metric definitions are internal (`services/spine/src/neon-workbench.ts`), not a published
contract. No tenant-scoped read-only DB credential for BI tools; `087_neon_operational_business_views.sql` provides views
but not the access path.

### 2. Unified customer 360 across CRM + support + billing
One customer record, one timeline, one owner; conflicts surfaced rather than silently overwritten.
Primitives: intake, understand, map, model, project.
**Partial (1).** Connectors and the mapping plane exist (`085`, conflict gate present); entity resolution exists. Missing:
a review surface where a human resolves cross-source identity — designed, not built.

### 3. Governed automation — "refunds under £200 may execute"
A capability with policy, approval threshold, execution, readback, reconciliation and receipt.
Primitives: model, act, prove.
**Partial (1).** Governance, approval, Hermes execution, readback and reconciliation exist and are proven on one path.
Missing: capability breadth — most capabilities stop at `resolved`, so the specific refund capability likely does not
exist yet (`unverified` for a payment provider).

### 4. Nightly file drop → warehouse
Customer drops three CSVs on a schedule; the Platform parses, maps, validates and lands canonical rows with a rejection
report.
Primitives: intake, map, prove.
**Blocked (2).** File intake missing (as #1); scheduling exists for workflow services but no file-triggered run. Rejection
reporting exists in mapping conflict states, so only the intake is truly absent.

### 5. Field-sales mobile UI built by the customer
The customer's own app over Platform context; no Human Workbench.
Primitives: project, serve.
**Partial (1).** Handoff contract and Gateway routes landed; `packages/session` exists. Missing: credential transport, so a
customer UI cannot obtain a usable credential. View authoring is also absent, so the app would consume entity APIs
directly rather than a view spec.

### 6. Agency managing 12 client tenants
One operator, twelve isolated tenants, switching without data bleed, per-tenant branding.
Primitives: serve, project, prove.
**Unverified.** Tenant isolation is designed as the root partition (RLS in migrations, `app.tenant_id`), and the Gateway
enforces membership. Not proven: cross-tenant denial for a *multi-tenant operator* identity, and per-tenant theming.
This scenario needs a live cross-tenant probe before any verdict.

### 7. AI assistant over customer data via an MCP host
Customer connects ChatGPT/Claude to their tenant; tools read authorised context; no privileged internals.
Primitives: serve, project, act.
**Partial (1).** 29 public MCP tools exist and the tenant MCP Pool is per-organisation; the handoff/consent path is
partial. Missing: readback-verified listing — a tool can be installed without proving it executes (`tool-verified` vs
`execution ready` distinction is designed, not enforced).

### 8. GDPR erasure of one customer across all sources
Find every record, erase or anonymise, prove it, keep the audit.
Primitives: prove, model, act.
**Unverified.** Retention/deletion concepts exist in governance and record versions exist; no erasure orchestration
across connectors was found. This is likely **blocked (2)**: no deletion propagation to providers and no erasure receipt.

### 9. Migration off a legacy CRM
Export 400k rows, map to canonical, dedupe against existing accounts, cut over with a reconciliation report.
Primitives: intake, understand, map, model, prove.
**Blocked (2).** Needs bulk file intake (absent) and a dedupe/merge workflow with human review (entity resolution exists;
the review surface does not). Mapping and reconciliation otherwise exist.

### 10. Executive weekly digest by email
Scheduled view, rendered as HTML, emailed to six executives, with a link back into the Platform.
Primitives: project, serve.
**Partial (1).** View specs exist as YAML and the projection engine can compose them; email delivery exists as a
connector category. Missing: a scheduled render-and-deliver path for a view (no scheduler-to-view binding found) and
view-level lineage so the email can cite sources.

## Results

| # | Scenario | Primitive failures | Verdict |
| --- | --- | --- | --- |
| 1 | Analytics over Excel + CRM | intake, model, serve | **Blocked (3)** |
| 2 | Customer 360 | project (review UI) | Partial (1) |
| 3 | Governed refund automation | act (breadth) | Partial (1) |
| 4 | Nightly file drop | intake, prove (rejection report exists) | **Blocked (1 hard)** |
| 5 | Customer-built mobile UI | serve (credential transport), project | Partial (1–2) |
| 6 | Agency, 12 tenants | unknown | **Unverified** |
| 7 | AI assistant via MCP host | serve (readback proof) | Partial (1) |
| 8 | GDPR erasure | prove, act | **Likely blocked (2)** |
| 9 | Legacy CRM migration | intake (bulk), project (merge review) | **Blocked (2)** |
| 10 | Executive digest | serve (scheduled render), prove (lineage) | Partial (1) |

**Of ten:** 0 fully deliverable by configuration today, 5 partial, 4 blocked or likely blocked, 1 unverifiable without a
live probe.

## What the pressure test actually shows

| Gap | Scenarios it blocks | Rank |
| --- | --- | --- |
| **File / bulk intake (CSV, XLSX)** | 1, 4, 9 | **1** |
| **View authoring** (and view-level lineage) | 1, 5, 9, 10 | **2** |
| **Credential transport + readback-verified serving** | 5, 7 | **3** |
| Published metric contract | 1, 10 | 4 |
| Cross-source identity review surface | 2, 9 | 5 |
| Capability breadth | 3, 8 | 6 |
| Erasure/deletion propagation | 8 | 7 |

Three gaps account for seven of the ten scenarios. That is the build order, and it matches the capability model's
register — the pressure test did not produce a different priority, it produced evidence for the same one.

## What this test does not establish

- No scenario was executed end to end; verdicts are static analysis of contracts plus the measurements cited.
- Scenario 6 (multi-tenant operator) and 8 (erasure) rest on absences I inferred, not on probes. Both need a live test
  before they are used to justify work.
- "Partial" is not "nearly done": a single missing primitive can be the difference between a demo and a delivery.
