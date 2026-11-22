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
