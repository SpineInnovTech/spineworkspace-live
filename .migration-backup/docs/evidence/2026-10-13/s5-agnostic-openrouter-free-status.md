# S5 authorization closure + universal abstraction audit
Date: 2026-10-13
Branch: `feat/s5-agnostic-runtime-openrouter-free-20261013`

## Merged prerequisite

PR #449 has been merged into `dev` at `aff73061008960e7f017c8de6ac96da18fcdf4c4`. Its tests were not run because GitHub Actions returned `startup_failure` and Vercel reported account-blocked deployments. That merge is **not** proof of Workbench runtime acceptance.

## Architecture invariant

```
Human / Workbench / Twin / Agent / Host / MCP / Plugin / Tool
  → CapabilityIntent(capabilityId="crm.account.update", businessObject="account")
  → One Auth identity + One Access tenant/workspace/account authority
  → resourceType crm.account + traits + providerRef "${provider:crm:account}"
  → S5 approved route binding (tenant, workspace, account, current connection, delegation ceiling)
  → adapter.salesforce.crm.account.update@3 OR adapter.hubspot.crm.account.update@2
  → provider operation + source readback → reconciliation → promotion
```

Canonical capability IDs **never** include provider, host, MCP, plugin, tool, agent or model IDs. Transport does not grant execution authority. Concrete adapter identifiers live only after an authenticated binding is selected.

## Implemented on this feature branch

- `packages/capability/src/s5-route-authority.ts` — pure fail-closed guard for tenant/workspace/account match, current binding status, capability/scope, agent delegation ceiling, approval requirement, adapter existence.
- `packages/capability/src/s5-route-authority.test.ts` — deny revoked/degraded/disconnected/expired connections, cross-tenant/cross-workspace MCP/plugin host routes, agent scope escalation, unapproved writes, missing adapters, literal providerRefs; demonstrate Salesforce/HubSpot/Attio adapter swapping.
- `packages/capability/src/execution.ts` — optional trusted pre-dispatch S5 callback, evaluated AFTER plan hash/decision verification but BEFORE connector/MCP dispatch. The callback is **not yet wired to Hermes**.
- `config/config.yaml` — new MuleSoft-style traits/resource type for `crm.account.update`, `providerRef` and capability tool. `config/capabilities/crm-account-update.yaml` and `config/providers/crm-account-adapters.yaml` segregate canonical and adapter concerns. Runtime compiler consumption of the new keys is **not verified**.
- `services/iw-agent-runtime/src/ecosystem/ai-gateway.ts`, Worker model defaults, `services/intelligence/src/think/cognitive-brain.ts`, `services/knowledge/src/triage-bot.ts`, `config/config.yaml` and `infrastructure/config/models.yaml`: OpenRouter `openrouter/free` is the default generation route. Calls fail visibly if the existing OpenRouter binding is missing. No automatic fallback to a more permissive model, no secret rotation.

## S5 exit gates (NOT YET CLOSED)

| Gate | Source-unit test coverage | Required live proof |
|---|---|---|
| Revoked connection | Added contract test | Hermes/Connector must fetch **current** binding state immediately before dispatch; revoke between prepare and execute; prove zero provider calls |
| Delegation ceiling | Added contract test | One Auth must sign/issue delegation bound to principal, tenant, workspace, scopes, capability; verify on each execution (and chain delegation) |
| Authorized execution | Added contract test + optional hook | Wire mandatory S5 preflight into Hermes; test approved action and denied out-of-scope action through actual provider adapter |
| Cross-tenant MCP | Added scoped-route test | Pool ingress must verify tenant-bound server authority; context.tenantId from caller JSON is NOT proof; run second-tenant denial through deployed pool |
| Canonical abstraction | Added source and route tests | Verify no Workbench/Twin/Canvas/agent direct provider operation or model ID leak; run config compiler against YAML |

**Critical blocker:** `services/mcp-pool/src/auth.ts` currently makes bearer protection opt-in and `/invoke` accepts caller-supplied `context.tenantId`. This is not acceptable as S5 proof without trusted, tenant-bound ingress authority. Do not close gate based on a passing unit test. `services/hermes/src/index.ts` also has not supplied the new S5 pre-dispatch callback from a trusted, fresh One Access lookup.

## Free-model policy

As checked against official OpenRouter documentation on 2026-10-13, `openrouter/free` routes to currently available zero-token-price models selected based on requested features; free tier lists 50 requests/day, and free routes can be volatile. This is suitable for **advisory intelligence** (Twin drafts, triage suggestions, schema assistance, autotuning suggestions); it is NOT authorization, deterministic reconciliation or approval authority.

- Existing SchemaAgent and AdaptiveAutotunerAgent use deterministic logic for their current implementations. The model gateway is the default **when** they request LLM intelligence, not a mandatory inference for deterministic validation or unchanged data.
- Route profiles and model capability requirements must be checked for function calling, structured output, prompt privacy, budget and retry. A free model cannot be silently promoted into a high-assurance decision maker.
- OpenRouter key is only a logical secret/env reference; this change did not write, inspect or rotate secret values.
- `services/iw-agent-runtime/src/ecosystem/ai-gateway.ts` retains explicit alternative adapter support; embeddings/realtime require specialised capability routes and cannot be presumed supported by `openrouter/free`.

## CI and proof

No CI, typecheck, config-compiler, TEST environment, provider call or live S5 test has been executed during these GitHub connector edits. Static file/source assertions and tests are added, not evidence of successful execution. **Do not merge this S5 branch as security-closed.**

Suggested commands on `dev` after CI access is restored:

```bash
pnpm --filter @spineworkspace/capability typecheck
pnpm --filter @spineworkspace/capability test -- src/s5-route-authority.test.ts
pnpm --filter @spineworkspace/workbench-config typecheck
pnpm --filter @spineworkspace/gateway test -- src/projections.test.ts
pnpm --filter @spineworkspace/iw-agent-runtime typecheck
pnpm --filter @spineworkspace/iw-agent-runtime test -- src/ecosystem/ai-gateway.test.ts
pnpm fabric:compile
```

Then run real TEST S5 proof with the Gateway, Hermes, MCP Pool, live connector bindings, and a second tenant; capture correlation receipts. No production deployment or key rotation.
