# Evidence — Memory + agentic Work slots across Work hosts

**Date:** 2026-10-03  
**Status:** Proven locally

## Claim

Every Work host mounts Views · Canvas · Memory as first-class slots. Agentic
Skills (governed propose → `pending_approval`) work when declared on non-sales
hosts (finance proven). Canvas hydrates from authorized entities only.

## Proof

```text
pnpm exec vitest run \
  components/projections/work-region-slots.test.tsx \
  components/projections/canvas-nodes-from-payload.test.ts
→ 14/14 pass
```

Hosts covered in parametrized Memory slot test: `sales`, `finance`, `support`,
`engineering`, `account-success`. Finance Skills invoke
`finance.invoice.review` → pending_approval.

## Boundary

Browser E2E across live Work host hostnames not run in this commit. Mock
gateway authority still sales-centric for projection compose.
Trace: SPINE-UI → SPINE-MEM → SPINE-GOV
