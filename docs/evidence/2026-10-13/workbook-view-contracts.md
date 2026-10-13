# Excel-defined Workbench views — repository integration (2026-10-13)

**Source:** Spine_Workspace_Complete_Human_AI_Workbench_Catalog(1).xlsx  
**Target:** `SpineInnovLabs/spineworkspace-live`, feature branch `feat/workbench-excel-view-contracts-20261013`

## What this patch does

- Converts **all 411 exact-source view rows** into a typed Workbench catalog in `packages/workbench-config/src/workbook-view-catalog.ts` (13 shared All Work entries + 151 native L1 entries + 247 proposals).
- Preserves exact labels, source identifiers, domain association, ordering, candidate destination, context anchor and source-based reconciliation classification.
- Maps Excel domain names to the **existing** projection identities; never creates a new tenant/identity/authority ID.
- Exports lookup utilities via `@spineworkspace/workbench-config` and a comparison against live-declared **manifest definitions** through `getWorkbookViewRegistryStatus`.
- Does not create Salesforce- or HubSpot-specific view binding. Provider-specific capabilities remain at the connector execution boundary.

## First functional batch — 11 reviewed canonical read projections\n\nThe first 11 catalog candidates have been composed into the real Web projection manifests and require explicit Gateway policy entries. They reuse the existing authorized `DomainViewShell` and `CanonicalOperationalView`, which render only source-backed records returned by Spine Fabric. Their routes are declared and the Work sidebar recognizes their canonical renderer. Sales and Account Success have explicit Work package items.\n\n| Domain | View | Canonical entity | Policy |\n|---|---|---|---|\n| Executive | Company Goals & OKRs | `strategic_objective` | `context_free` |\n| Sales | Leads & Qualification | `lead` | `context_free` |\n| RevOps | Cross-Team Handoffs | `handoff` | `context_free` |\n| Account Success | Customer Onboarding | `success_plan` | `active_entity` |\n| Support | Case Management | `ticket` | `context_free` |\n| Marketing | Lead Scoring | `lead` | `context_free` |\n| Finance | Accounts Receivable | `invoice` | `context_free` |\n| Operations | Capacity Planning | `resource` | `context_free` |\n| Engineering | Technical Debt | `bug` | `context_free` |\n| Human Resources | Employee Directory | `employee` | `context_free` |\n| Legal | Contract Repository | `contract` | `context_free` |\n\n**Activation is not acceptance:** none has completed authenticated TEST data hydration, policy/RBAC/field redaction or Twin flow verification. These are functional read projections (where authorized data exists), **not eleven independently built specialized dashboards**. Actual source contract/semantic filtering and dedicated interaction design remain to be proven.\n\n## Not implemented or claimed

- **212 proposed candidates** remain without a new runtime contract after this 11-view batch (the existing 223 planned candidates in the pre-change coverage snapshot minus 11). No dynamic loaders, provider data routes, authorization policy entries, or AI executions were fabricated.
- **24 Product proposals** are blocked by the existing Engineering fallback doctrine; this patch does not silently create Product L1.
- **24 Platform proposals** must route through shared Platform / Administration surfaces, NOT a new Platform Work domain.
- No live acceptance test, tenant isolation test, authenticated click-through, data hydration test, or Twin/HITL execution proof has run in this patch.
- `implemented-unverified` describes component existence, NOT functional proof.

## Why candidates are not appended directly to the live projection manifest

`services/gateway/src/projections.ts` enforces SHA-stable explicit per-view policy coverage: a manifest with an added view but no matching policy is rejected (fail closed). Automatically adding hundreds of candidates or auto-generating `context_free` policies would undermine One Auth and tenant/role/field gating. Therefore this patch registers all workbook rows as **typed catalog definitions, not active runtime views**.

## Activation sequence for the remaining catalog-only views

1. Assign business semantics and canonical entity type, relationships and governed Canvas blocks.
2. Implement the real Workbench view using authorized payloads from Spine Fabric, not sample arrays or illustrative KPIs.
3. Add a route to the domain runtime registry and a production-compatible projection manifest definition.
4. Add a *reviewed* explicit policy entry (permissions, active entity/work, role, department, and elevated control requirements where needed).
5. Validate tenant and second-tenant denial, field-level policy and source-backed/empty-state evidence.
6. Verify Twin proposal → approval → governed execution → receipt → reconciliation when the view has mutations.
7. Only then mark `implemented-verified` and expose the view as available in the Workbench sidebar.

## Validation

```bash
pnpm --filter @spineworkspace/workbench-config typecheck
pnpm --filter @spineworkspace/web test -- lib/projection-registry/workbook-view-catalog.test.ts lib/projection-registry/workbook-runtime-views.test.ts\npnpm --filter @spineworkspace/gateway test -- src/projections.test.ts\npnpm --filter @spineworkspace/gateway typecheck\npnpm --filter @spineworkspace/web typecheck
node_modules/.bin/tsx tools/workbench-integration/coverage-reconcile.ts
```

The commands above have **not** been executed in this connector-only pass. GitHub Actions returned `startup_failure`; external Vercel statuses also show account-blocked deployments. Source-level audits checked 411 unique source IDs, all 11 activation/source-policy matches, no duplicate donor paths, and package/sidebar declarations. These checks are not substitutes for a TypeScript build or TEST sign-off.
