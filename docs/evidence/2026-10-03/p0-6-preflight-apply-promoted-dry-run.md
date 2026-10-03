# P0.6 — Preflight apply dry-run on promoted Cap-First values

**Date:** 2026-10-03  
**Ownership:** `discover-host-and-managed-only`

## What was proven

With `confirmed_by_one_access=true` forced only on a temp copy of the operator
template (canonical template remains `confirmed_by_one_access=false`),
`p0-6-preflight-apply.mjs` patches freeze YAML for:

| Field | Applied value |
| --- | --- |
| workspace | `iw-customer-zero` |
| user | observational D1 principal id |
| host.type | `devin` |
| host.installation_id | `hr_devin_*` |
| support.provider | `linear` |
| support.connection_id | `linear_shawn-avowed` |
| communication.provider | `customer-io` |
| communication.artifact_id | `host:devin:customer-io` |

CRM fields correctly skipped (`null`) until managed OAuth ACTIVE.

## Commands

```bash
# temp template with confirmed_by_one_access=true (do not commit)
node scripts/p0-6-preflight-apply.mjs --from <temp.json> --freeze <temp.yaml> --confirm-one-access --dry-run
```

## Unproven

- Live CRM managed ACTIVE (Pipedrive or HubSpot)
- Founder One Access confirmation on the real template
- Apply to canonical `P0-6-PREFLIGHT-FREEZE.yaml`
- C01 / C10 / C14 PRODUCTION PROVEN

## Boundary

No IW Nango OAuth invented. Canonical freeze and template not mutated by this dry-run.

## Trace

`SPINE-CAP` · `SPINE-ECO` · `SPINE-OPS`
