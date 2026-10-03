# P0.6 One Access — live Descope management confirm

**Date:** 2026-10-03T11:56:37Z  
**Result:** `ok=true` · `live.ok=true` · `release_ready=true` (audit re-run)

## Principal

| Field | Value |
| --- | --- |
| Descope loginId | `founder@spineworkspace.com` |
| Descope userId (freeze subject) | `U3JTnantN8p3F9RWrVP55mp53Alh` |
| Operator `confirmed_by` | `nirmal@spineworkspace.com` |
| Project fingerprint | `P3HJ…JWTW` |
| Credentials source | env (`DESCOPE_PROJECT_ID` + `DESCOPE_MANAGEMENT_KEY`) |
| Account status | `invited` |

## Commands

```bash
node scripts/p0-6-one-access-descope-confirm.mjs --live --write --json
# → docs/evidence/2026-10-03/p0-6-one-access-descope-live-confirm.json

node scripts/p0-6-preflight-apply.mjs \
  --from docs/evidence/2026-10-03/p0-6-preflight-freeze-operator-template.json \
  --confirm-one-access --via-descope

node scripts/p0-6-release-readiness-audit.mjs --json
# release_ready=true · traceability_status=Release-ready
```

## Proof notes

- Subject match + loginId match against live Descope management API.
- Secrets never echoed (fingerprints / domains only).
- Cap-First plane unchanged: CRM/support managed (Composio), communication host.

## Boundary

Does not invent IW-owned Nango connections. WorkOS is not Customer Zero One Access.
