# Evidence — Cloudflare-native CI/CD adoption + telemetry fail-closed (2026-10-08)

Redaction-first. Records ADR-2026-10-08-03 adoption work and the telemetry security finding from the architecture review.

## Telemetry security finding — fixed

**Finding (review, verified in source):** `services/telemetry` exposed `GET /api/logs` — an unauthenticated `SELECT * FROM worker_logs` against the shared spine-cache D1 — with no `workers_dev = false` and no routes. If deployed, the workers.dev subdomain served raw platform logs cross-tenant.

**Fix (this change):**
- Fetch handler is fail-closed: every non-root path requires `x-service-secret` matching the configured `SERVICE_SECRET`; missing worker secret fails closed (401).
- Root identity ping stays open for health probes.
- `workers_dev = false` added to `wrangler.toml` — no public workers.dev surface.
- No caller breaks: the Gateway's `TELEMETRY` binding is declared but never invoked (verified by grep); the tail consumer path is unchanged.

| Check | Result |
| --- | --- |
| Telemetry fail-closed vitest | 5/5 pass |

## ADR recorded

`docs/canonical/adr/ADR-2026-10-08-03-cloudflare-native-cicd-and-observability.md` — founder decision: Workers Builds as the CI/CD default for `spineworkspace-live` and `spinemarketing`; governed production promotion preserved (versions upload without activation, `release:deploy` + confirm-production + evidence); Cloudflare Observability as the default platform with Spine audit evidence kept separate; Datadog removed only after a proven CF-native validation + rollback drill; MCP estate discoverable but never compulsory runtime hops; telemetry retirement sequenced behind retention/export confirmation.

## Not done (operator-side, sequenced)

- Cloudflare dashboard-side Workers Builds connection for both repositories (non-production validation first).
- Datadog credential removal (blocked on the rollback drill).
- Telemetry raw-store retirement (blocked on native-querying + R2 archive confirmation).
- TEST Worker deployment and T1–T3 remain NO-GO.