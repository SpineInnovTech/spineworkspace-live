# Platform Console — Govern mock gateway chain (L)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Trace: SPINE-GOV, SPINE-UI

## What this proves

The Console BFF parsers accept the same JSON the local mock Gateway serves for universal Console steps **3–4** (approval queue + plan review). This is **Connected (L)** evidence: it does not replace authenticated browser readback or production Govern bindings.

| Step | Gateway (mock `:8786`) | Console BFF |
| --- | --- | --- |
| Queue | `GET /api/v1/govern/approvals` | `readApprovalQueue` → `GET /api/v1/govern/approvals` route |
| Review | `GET /api/v1/govern/approvals/{planId}` | `readApprovalReview` → govern detail page |
| Traces | `GET /api/v1/governance-console/traces` | `readGovernanceConsole` → `/govern/traces` |
| Audit | `GET /api/v1/governance-console/audit` | `readGovernanceConsole` → `/govern/audit` |
| Executions | `GET /api/v1/governance-console/executions` | `readGovernanceConsole` → `/govern/executions` |

Fixture plan ids: `xpl_mock_console_1`, `xpl_mock_console_2`.

## Commands

```bash
node --test .cursor/mock-platform-console.test.mjs
cd apps/platform
pnpm exec vitest run lib/server/console/gateway-mock-govern-chain.test.ts lib/server/console/gateway-mock-governance-console-chain.test.ts
pnpm exec vitest run app/api/v1/govern/approvals/route.test.ts app/api/v1/govern/approvals/\[planId\]/route.test.ts
```

## Not proven (matrix D/V)

- One Auth sign-in → Console session cookie → rendered Home / Govern pages in a browser
- Production Govern Worker bindings (PL-08)
- Vercel preview deploy (account block, 2026-11-25)