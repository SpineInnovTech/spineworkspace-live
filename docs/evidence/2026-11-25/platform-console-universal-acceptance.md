# Platform Console — universal acceptance checklist (L-level)

Date: 2026-11-25 · Branch: `cursor/platform-shell-keyboard-6359` · Matrix: `docs/operations/platform-console-wiring-matrix.md`

**Audience:** Any entitled **admin** workspace on Platform (`apps/platform`). Not tied to a design-partner tenant. Fixture labels on S026 remain visible until live telemetry replaces them.

## Definition of L-ready (this release)

| # | Requirement | Proof | Status |
| --- | --- | --- | --- |
| 1 | Admin session resolves through Gateway scope | Fixture JWT + `POST /api/v1/auth/session` on loopback; production: One Access cookie | L (fixture); D/V open |
| 2 | Home (S026) KPI strip reads Board overview when gateway healthy | Playwright test 1; `platform-home-metrics` vitest | L |
| 3 | Govern queue + review BFF match Gateway envelopes | `gateway-mock-govern-chain.test.ts`; Playwright tests 2–3 | L |
| 4 | Integration registry + connection detail rail | `gateway-mock-connection-detail-chain.test.ts`; Playwright tests 4, 7 | L |
| 5 | Configure discovery (matrix row 3) | `gateway-mock-workspace-discovery-chain.test.ts`; Playwright “Configure discovery”; probe `workspace/discovery` | L |
| 6 | Screen catalog + deep links (`?q=`, Govern/Integrate chrome) | Playwright test 11; `govern-console-ids.ts` | L |
| 7 | Govern traces / audit / executions / observability / activity (matrix 14) | `gateway-mock-governance-console-chain.test.ts` (5 views); Playwright tests 5–9, 12 | L |
| 8 | Connected hosts inventory (access grants) | `gateway-mock-access-grants-chain.test.ts`; Playwright test 12; mock router 16/16 | L |
| 9 | Activation hub + Board activation surface | `gateway-mock-activation-chain.test.ts`; Playwright tests 14–15; probe `activation/runs` | L |
| 10 | Workspace configuration versions (matrix row 9) | `gateway-mock-configuration-chain.test.ts`; Playwright test 13; probe `configuration-lifecycle/versions` | L |
| 11 | Context knowledge search | `gateway-mock-knowledge-search-chain.test.ts`; Playwright “Context knowledge”; probe `knowledge/search` | L |
| 12 | Context continuity console | `gateway-mock-continuity-console-chain.test.ts`; Playwright “Context continuity”; probe `continuity-console` | L |
| 12a | Workspace schema record (matrix row 7, record only) | `gateway-mock-onboarding-schema-chain.test.ts`; Playwright “Configure schemas”; probe `onboarding/schema` | L |
| 12b | MCP inventory read | `gateway-mock-mcp-inventory-chain.test.ts`; Playwright “MCP pool”; probe `mcp-inventory` | L |
| 12c | Developer usage read | `gateway-mock-developer-console-chain.test.ts`; Playwright “Developer usage”; probe `developers` | L |
| 12d | Twin Home admitted records | `gateway-mock-twin-signals-chain.test.ts`; Playwright “Twin Home”; probe `cognitive/twin/signals` | L |
| 12e | Memory board approved note | `gateway-mock-memories-chain.test.ts`; Playwright “Memory board”; probe `cognitive/memories` | L |
| 12f | Knowledge board document list | `gateway-mock-knowledge-documents-chain.test.ts`; Playwright “Knowledge board”; probe `knowledge/documents` | L |
| 12g | Pipeline observation read | `gateway-mock-pipeline-console-chain.test.ts`; Playwright “Pipelines shows”; probe `pipeline-console` | L |
| 12h | Entity graph admitted nodes | `gateway-mock-context-graph-chain.test.ts`; Playwright “Entity graph”; probe `context-graph` | L |
| 12i | Model routing default policy | `gateway-mock-intelligence-console-chain.test.ts`; Playwright “Model routing”; probe `intelligence-console` | L |
| 12j | Usage labeled zero meter | `gateway-mock-billing-usage-chain.test.ts`; Playwright “labeled zero meter”; probe `billing/usage` | L |
| 13 | UI doctrine: fixture banners on illustrative metrics | `platform-home-screen.tsx` policy banner | L |
| 14 | Design-system primitives on touched surfaces | Visual/vision gate out of scope this PR; ESLint + tsc clean in `apps/platform` | L mechanical |

## One-command local proof

```bash
node scripts/check-platform-console-local-proofs.mjs
# or
pnpm exec playwright test --config tests/playwright/platform-console.config.ts
```

## Not claimed (D/V)

- Production Govern bindings (matrix PL-08)
- Vercel preview deploy (account block 2026-11-25); see [platform-console-production-dv-runbook.md](./platform-console-production-dv-runbook.md)
- Capability invoke from Console (matrix row 11)
- Discovered provider objects and mapping writes (matrix rows 7 catalogue / 8). The current workspace schema record is L via `onboarding/schema`; the canonical catalogue stays static

## Trace

SPINE-UI, SPINE-GOV, SPINE-ECO, SPINE-OPS