# P0.6 pre-flight blockers — aggregate operator report

**Date:** 2026-10-03  
**Tenant:** `iw-customer-zero`  
**Sources:** preflight validate + D1 evidence + registry hints (summary)

## Status

| Check | Result |
| --- | --- |
| Pre-flight freeze populated | **No** (16 missing required fields) |
| D1 CRM/support/communication | **Blocked** (5 infra connections only) |
| Ready for C01/C10/C14 live harness | **No** |

## D1 certification blockers (live-confirmed 2026-10-03)

Cloudflare MCP D1 query matches evidence JSON: descope, devin, github, neon, vercel only.

1. No CRM connection (`apollo`, `pipedrive-openapi`)
2. No support connection — One Access mandatory
3. No communication connection (`gmail`, `google-calendar`, `google-workspace`)

## Operator actions (priority)

| Priority | Action |
| --- | --- |
| P0 | Connect authorized CRM to Customer Zero |
| P0 | Resolve support.provider + support.connection_id from One Access |
| P0 | Connect authorized communication source + artifact_id |
| P1 | Confirm workspace/user/role in One Access and write to freeze |
| P1 | Set host.type + host.installation_id (G42 / C10) |
| P1 | Create renewal-risk Work + goal/KPI ids before C14 |
| P2 | Populate trace lineage after first live harness run |

## Observational candidates (do not auto-write)

- `workspace`: `iw-customer-zero`
- `user`: `U3JTnantN8p3F9RWrVP55mp53Alh`

## Replay

```bash
node scripts/p0-6-preflight-blockers.mjs
node scripts/p0-6-preflight-blockers.mjs --json > docs/evidence/2026-10-03/p0-6-preflight-blockers.json
node scripts/p0-6-preflight-hints.mjs --summary
```

## Boundary

Aggregate report is observational. Operator must confirm One Access bindings before
writing vendor fields into `P0-6-PREFLIGHT-FREEZE.yaml`.
