# Spine hub workbench

Date: 2026-11-13

## What this proves

- `executableSpineAnchor` rejects demo ids and `source: "provider_api"`.
- `executeGoverned` throws `spine_anchor_required` and does not call the provider adapter when the approved plan has no Spine id.
- `planSignupHydration` returns creamy immediately and `full_sync_due_at` exactly 12 hours later.
- `decideScheduledSync` stays on skip until that timestamp, then returns `full` once.
- `EntityAssembler` reads the injected Spine reader and does not call `PIPELINE.fetch`.
- `routeSpineHubEvent` refreshes named spokes from a Spine event and ignores provider API and demo events. The route is never executable.
- Host prepare returns `spine_anchor_required` and writes no handoff package when work is missing or the id starts with `demo_`.

## What this does not prove

- No live signup, no live connector extract, and no production cron run.
- Demo rows in the hydration step are fixtures. They are not Spine records and they are not live proof.
- The event stream still depends on a verified Gateway session. This change does not show that stream in a browser session.
