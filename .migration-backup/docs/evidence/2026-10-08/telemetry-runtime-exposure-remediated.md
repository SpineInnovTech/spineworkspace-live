# Evidence — telemetry runtime exposure remediated (2026-10-08)

Redaction-first. Runtime verification, kept separate from the source fix (`cloudflare-native-cicd-adoption.md`, PR #380).

## Exposure confirmed (runtime)

- Public endpoint: `https://spineworkspace-telemetry.connect-a1b.workers.dev/api/logs`
- Probed unauthenticated: **HTTP 200 with raw `worker_logs` rows** (tail events from the shared spine-cache D1 — script names, timestamps, full log payloads). Body contents are deliberately not reproduced here; the exposed rows dated back to June and included internal write events.
- Deployed worker = the pre-fix build (the source fix in PR #380 was not deployed).
- Account workers.dev subdomain: `connect-a1b` (evidence: `docs/evidence/2026-10-07/t2-workbench-e2e-pass.md`).

## Remediation performed (live)

| Step | Result |
| --- | --- |
| Vault-held `CLOUDFLARE_API_TOKEN` (`cfut_…` user token) validated against the API | 200 (the Infisical CLI stdout carries an npm update banner — token extraction must filter for the `cfut_` line) |
| `PATCH /workers/scripts/spineworkspace-telemetry/subdomain` | Rejected — 10405 "Method not allowed for this authentication scheme" (user-token scheme) |
| `POST /workers/scripts/spineworkspace-telemetry/subdomain` `{"enabled": false}` | **Success** → `{"enabled": false, "previews_enabled": false}` |
| Public re-probe after propagation | First probe **404** (route closed); authoritative setting re-read confirms `enabled: false` |

## State after remediation

- The unauthenticated public route is **closed** (verified live + via the authoritative settings API).
- The deployed worker **code is still the old build** — log ingestion into `worker_logs` (spine-cache D1) continues. Redeploy the reviewed build (with `workers_dev = false` baked into `wrangler.toml`) at the next TEST/prod deploy.
- Retained `worker_logs` rows (June → today) remain in spine-cache D1. Per ADR-2026-10-08-03 the raw store is a stopgap; review/purge the retained rows as part of the retirement sequencing (contents may include business-context payloads).
- Rollback of the disable (if ever needed): `POST …/subdomain {"enabled": true}` — should be refused; the stopgap reader is replaced by native Cloudflare querying.

## Timeline (UTC)

- ~14:37Z — live probe: 200 unauthenticated (exposure confirmed).
- ~15:55Z–16:05Z — remediation: subdomain disabled via API; propagation verified 404 at 16:05:35Z; authoritative setting confirmed.

## Not proven / residual

- No attempt to enumerate how many unauthenticated reads occurred during the exposure window (query access to that metric requires the observability APIs — recommend reviewing the telemetry worker's request metrics for the window 2026-06-02 → 2026-10-08).
- The `worker_logs` D1 rows themselves (retained payloads) — purge decision pending under the ADR-03 retirement sequence.