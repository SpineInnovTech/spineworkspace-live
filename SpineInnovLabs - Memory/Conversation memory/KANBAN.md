# SpineInnovLabs continuity Kanban — 2026-10-08 late (post ADR-03/04)

## Now

- **`dev` at `4bcdad622`** — PRs #374–#383 merged. `main`/`staging` at `891254f75`.
- **ADR-2026-10-08-03**: Workers Builds replaces CircleCI (service-scoped builds; governed promotion); Cloudflare Observability default; Datadog removal gated on rollback drill. Dashboard connection = operator work.
- **ADR-2026-10-08-04**: two interfaces ratified — **IW Spine Tools (MCP)** and **IW Continuity Bridge** (communication/continuity layer; transports MCP, A2A, ACP, APIs, events — not merely an MCP server). Canon §3 amended. Enforced public surface = **29** ratified semantic tools (founder doc's 24 and R9 label's 19 were stale; label corrected, list unchanged). npm: `iw-spine-network@1.0.0` published 2026-08-20 with stale metadata (retired brand, 19-tool count) — republish sequenced; `iw-continuity-bridge` not on npm — publication gated on Bridge certification.
- **Telemetry**: source fail-closed (PR #380) **and** runtime exposure closed live (workers.dev subdomain disabled via API, verified 404 — `telemetry-runtime-exposure-remediated.md`). Retained `worker_logs` rows in spine-cache D1 pending the ADR-03 purge decision. Redeploy the reviewed build at the next deploy.
- Migration `024` applied to TEST D1 (13:57:25Z–14:01:15Z window; backup outside repo = rollback artifact). Schema-compat + resolver deny-by-default landed (PR #379).
- T1–T3 **NO-GO**. Cloudflare prod **not** deployed. TEST Workers still on pre-fix builds.

## Next

1. TEST Gateway/Store/app deploys (post-024, post-schema-compat, telemetry build with `workers_dev=false`).
2. Descope health → T1 → T2 → T3.
3. Operator: Workers Builds dashboard connection per ADR-03 (spinemarketing first).
4. `iw-spine-network` metadata republish (29 tools, current naming) — after T1 gate or with the Bridge publication.
5. Prod `PRAGMA` audit before any prod migration. Never `wrangler d1 migrations apply` on TEST.

## Waiting

- Descope management reachability; deploy gate (manual/parameterized); Neon credential rotation (pasted in chat — treat as exposed; replacement into Infisical).