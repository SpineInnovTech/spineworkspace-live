# Continuity Bridge Handoff — Compose/authorize + slot execute + WIG seams

**Session:** 20261003T133500Z  
**Branch:** `cursor/multi-domain-estate-6413`  
**Agent:** Cursor Cloud  
**Mode:** Investigation (no code changes)

## Declaration

I have read the SpineInnovLabs constitutional documents.

## Goal

Map gateway compose/authorize coverage vs estate Work projections; identify governed-execute and WIG next seams.

## Findings

### 1. ADAPTIVE_TO_LEGACY_DEPARTMENT vs WORK_PROJECTIONS

- Map: `packages/projection-engine/src/projection-engine.ts` `ADAPTIVE_TO_LEGACY_DEPARTMENT` + `adaptiveDepartmentToLegacy`
- Estate labels: `packages/workbench-config/src/domain-estate.ts` `WORK_PROJECTIONS` (22)
- **Mapped: all 22.** **Unmapped: none.**
- Unit lock: `packages/projection-engine/src/projection-engine.test.ts` `adaptive department compatibility` (27 cases incl. fail-closed)

### 2. Gateway compose/authorize focus

- File: `services/gateway/src/projections.test.ts`
  - `describe("department authorize aliases")` → `matchesTrustedDepartment`
  - `describe("focus projection compose/authorize")` → `routeProjectionRequest` compose
- Focus compose: sales, account-success (+cs), content (+marketing), technical-account-success, book-of-records
- Auth helpers: `services/gateway/src/projections.ts` `matchesTrustedDepartment`, `DOMAIN_DEPARTMENT_ALIASES`, `routeProjectionRequest`
- Evidence: `docs/evidence/2026-10-03/backend-compose-authorize-focus.md`

### 3. Slot execute

- UI: `apps/web/components/projections/work-region-slots.tsx` `BindingSlot` — list only; copy says execution stays on governed path
- Profile resolve: `packages/projection-engine/src/resolvers/projection-profile-resolver.ts` `resolveBindings` → `executable_binding` when authority allows
- Existing entry points (not wired from BindingSlot):
  - `services/gateway/src/workbench-capabilities.ts` `routeWorkbenchCapabilityRequest` → resolve / invoke / approve
  - `packages/capability/src/resolver.ts` `resolveCapability`
  - Gateway → HERMES `/api/v1/hermes/execute`; Hermes `POST /execute` requires Governance-issued `AuthorizedExecutionCommand`
  - `DomainViewShell` “Inspect governed action →” Execute button is **disabled** until proposal + approval + handler

### 4. WIG among mature L1

- Zero `aria-live` under salesops/marketing/finance/revops/bizops
- `focus:ring` without `focus-visible`: **marketing** (`marketing-views.tsx` forms search), **bizops** (workflows, clients, crm, accounts, tasks, documents, integrations, workflow-canvas)
- salesops / finance / revops already use `focus-visible` on typed search inputs

## Smallest safe next seams

1. **Compose certify:** extend `focus` table in `projections.test.ts` with marketing, finance, revops, support, founder (+ alias pairs already in `DOMAIN_DEPARTMENT_ALIASES`)
2. **Slot execute:** wire `BindingSlot` executable rows → `POST .../workbench/capabilities/{id}/invoke` using `capabilityRef` / `bindingRef`; do not call Hermes directly from UI
3. **Guidelines:** fix `focus:ring`→`focus-visible` on marketing forms search + bizops search inputs; add `aria-live="polite"` on filtered result counts

## Still open

- Full estate compose beyond focus five
- Governed execute from Work slots
- Broader L1 guidelines + vision gate
- DNS / distinct host deploys

## Proof

- Read-only inventory; no runtime commands required for this handoff
