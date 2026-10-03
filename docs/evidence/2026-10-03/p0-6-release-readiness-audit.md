# P0.6 release readiness audit — 2026-10-03

## Command

```bash
node scripts/p0-6-release-readiness-audit.mjs
node scripts/p0-6-release-readiness-audit.mjs --json
```

Exit **0** only when `release_ready: true` and `traceability_status: Release-ready`.

## Snapshot (branch `cursor/p0-6-context-fetch-v2-6413`)

| Check | Result |
| --- | --- |
| Local certification gates | PASS (23 pass / 1 known-fail / 0 fail) |
| Gateway/deploy bindings | PASS (deploy-readiness + freeze runtime revisions) |
| Pre-flight freeze populated | FAIL (16 vendor fields null) |
| D1 CRM/support/communication | FAIL |
| Operator template confirmed | FAIL (`confirmed_by_one_access: false`) |
| Live traces C01/C10/C14 | FAIL (0 recorded) |
| Gap register blocking rows | FAIL (G21 Unknown, G42 Unknown; G46 Partial — non-blocking) |
| Renewal-risk loop E2E | FAIL |

**release_ready:** false  
**traceability_status:** In progress

## Operator unblock sequence

1. Connect CRM/support/communication to Customer Zero D1
2. Confirm bindings in One Access → apply operator template
3. Run C01/C10/C14 harnesses with operator JWT; record traces
4. Close G21/G42 with live trace evidence; G45 operator sign-off; G46 importer reconciliation (deferred, non-blocking)

See `p0-6-connect-providers-operator-path.md` and `P0-6-OPERATOR-NEXT-STEPS.md`.
