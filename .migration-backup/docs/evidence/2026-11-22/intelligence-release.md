# Intelligence release and its PostgreSQL owner schema

Date: 2026-11-22. Founder-approved direct release from a Claude Code cloud session.

## Read-only check of the 5 remaining PostgreSQL owner migrations (production)

PostgreSQL 18.7 (constant defaults are metadata-only). Affected tables are 24-208 kB.
`spine.continuity_episodes` has 0 rows and no writer. No triggers existed on the fenced tables.

- Safe and applied for Intelligence: `pg-111-intelligence-runs` (new table), `pg-112-intelligence-run-scope`
  (column and index on that table). Restore point first: Neon branch `br-twilight-tooth-awqbnmuv`
  (LSN `0/B07F400`). Planner readback for `intelligence`: `READY_NO_CHANGES`.
- Held: `pg-110-work-revision-fence`. Pipeline's work-continuity writer advances `write_revision` on
  `spine.work_records` and `spine.decision_records`; apps/web's capability routes
  (`lib/capability/authority-store.ts`, `app/api/capability/approve/route.ts`) update the same tables
  without advancing it. Once Pipeline writes a record, Workbench approvals and executions on it would
  be refused (`work_write_revision_must_advance`). Pipeline, `pg-100` and `pg-111-fortress-episodes`
  wait for apps/web writers that advance the revision and a republished Workbench.

## Intelligence

`spineworkspace-intelligence` `7c14dce6` (live since 2026-11-01) -> `81e89c90` from `main` `0ef7960e`.
release:check, dry run, deploy, Gateway health, web and platform smoke, both MCP endpoints passed.
Receipt: [intelligence-release-receipt.json](intelligence-release-receipt.json).

## Found: SERVICE_SECRET is missing on almost every Worker

The shared service-to-service key `SERVICE_SECRET` is read by about 17 services but is set only on
`spineworkspace-govern`. Every path that depends on it fails closed in production, including the
Gateway's intelligence console (`503 intelligence_console_unavailable`, before and after this
release). Provisioning it is a platform-wide change and is not part of this release.

## /app sign-up with a real inbox

Live: Create account form -> confirmation email ("Spine Platform — Confirm your email", from
noreply@notify.spineworkspace.com, 17 s) -> link signs the user in and starts onboarding -> password
sign-in works. Test inbox from mail.tm; test account marked safe to delete.

## SERVICE_SECRET map (read-only, from main and the live Worker secret lists)

Set in production only on `spineworkspace-govern`. Every checker fails closed when it is unset
(403/401/503), so nothing is exposed; the dependent paths are simply unavailable.

| Role | Services |
| --- | --- |
| Sends `x-service-secret` | gateway (to connector, govern, integration-management, intelligence, pipeline), govern (pipeline, spine), hermes (govern, pipeline), intelligence (govern, pipeline), loader (connector), connector (loader), connector-sync (connector), mcp-connector |
| Checks it | connector (`/internal/capability/*` incl. `dispatch`, `/internal/personal-hubspot/*`), pipeline (`/internal/console/*`, context graph, continuity, activation hydration), intelligence (console policy), hermes, signals, govern, telemetry, integration-management-mcp; conformance is a test harness |

Proposed rollout (not done): one new value; set it first on every checker (nothing new opens while
no sender holds it), then on each sender one at a time with health, smoke and signed-in checks after
each, so every newly enabled path is verified on its own. Govern's current value would be replaced.
Note: connector `/internal/capability/dispatch` is governed execution against external providers;
enabling its senders turns that path on in production for the first time.

## pg-110 and the Workbench writers: design note

apps/web `lib/capability/authority-store.ts:749` updates a Pipeline-owned `spine.work_records` row
(status `completed`, `verified_in_source_provider`) after a provider action, then notifies Pipeline;
`:707`, `:719` and `app/api/capability/approve/route.ts:329` update `spine.decision_records`.
Pipeline allocates `write_revision` from a global sequence (`pipeline_work_write_revisions`) and only
writes when its revision is higher. Advancing the revision from apps/web (+1) would compete with that
sequence and could make Pipeline's next legitimate write lose. Migration 110 states older writers must
fail rather than mutate fenced rows. The fix is to move these status changes behind Pipeline's
canonical writer (it already receives the notification); a design change across apps/web and
pipeline, so not made here.

## SERVICE_SECRET rollout (founder-approved: all except Connector)

One new value set on 15 Workers in three phases: check-only (pipeline, spine, store, webhook-ingress,
telemetry, integration-management-mcp), check-and-send (govern, which replaced its old value;
intelligence, hermes, signals, loader, connector-sync), send-only (gateway, mcp-connector,
twin-orchestrator). Before setting, the live code of the six oldest Workers was inspected: all refuse
without the key (pipeline also admits service-binding calls), so no open path closed. Quick checks
after each Worker; strict Gateway verification, web and platform smoke and the three signed-in
suites after each phase: all passed.

Result: the Gateway's intelligence console answers 200 (was 503). Pipeline's context graph and
continuity console still answer 503 because the live Pipeline build (2026-11-01) predates those
routes; they arrive with the Pipeline release. `spineworkspace-connector` has no key, so governed
dispatch stays closed. Receipt: [service-secret-rollout-receipt.json](service-secret-rollout-receipt.json).
