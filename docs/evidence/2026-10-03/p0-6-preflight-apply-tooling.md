# P0.6 pre-flight apply tooling — 2026-10-03

## Purpose

Operator workflow to populate `P0-6-PREFLIGHT-FREEZE.yaml` from One Access–confirmed
bindings without auto-applying registry hints.

## Scripts

| Script | Role |
| --- | --- |
| `p0-6-ecosystem-freeze-candidates.mjs` | Emit JSON template with observational + registry candidates |
| `p0-6-preflight-apply.mjs` | Apply confirmed JSON to freeze YAML |
| `p0-6-preflight-apply.test.mjs` | Guardrails: refuse without confirm, write/dry-run behavior |

## Operator flow

```bash
node scripts/p0-6-ecosystem-freeze-candidates.mjs --write-template docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json
# Confirm bindings in One Access; set field values; confirmed_by_one_access=true
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access --dry-run
node scripts/p0-6-preflight-apply.mjs --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json --confirm-one-access
node scripts/p0-6-preflight-validate.mjs
```

## Validation (2026-10-03)

- `node --test scripts/p0-6-preflight-apply.test.mjs` — 4/4 pass
- Template generated with `confirmed_by_one_access: false` (correct — not operator-verified)
- Live freeze unchanged until operator applies confirmed template

## Blockers (unchanged)

- One Access MCP unavailable in cloud agent session (WorkOS auth timeout)
- Customer Zero D1: no CRM/support/communication connections
- C01/C10/C14 harnesses: `ready_for_live_execution: false`
