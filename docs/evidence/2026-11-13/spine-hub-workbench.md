# Spine hub workbench

Date: 2026-11-13

Frozen by ADR-2026-11-13-01.

Phrase: Spine is the hub, projections are the spokes, events propagate verified change, and commands govern consequential work.

## What this proves

- `executableSpineAnchor` rejects demo ids and `source: "provider_api"`.
- `executeGoverned` throws `spine_anchor_required` and does not call the provider adapter when the approved plan has no Spine id.
- `planSignupHydration` returns creamy immediately and `full_sync_due_at` exactly 12 hours later.
- `decideScheduledSync` stays on skip until that timestamp, then returns `full` once.
- `EntityAssembler` reads the injected Spine reader and does not call `PIPELINE.fetch`. That read belongs to the Projection Engine while it materializes. It is not a Workbench table query.
- `routeSpineHubEvent` refreshes only `projection.updated` when the payload names projection ids and the source is the Spine outbox. Lifecycle events, provider acknowledgement, provider API payloads, and demo rows do not refresh and are never executable.
- The workbench stream init names Spine as the hub and Gateway as transport. It does not invent spokes. `workbenchProjectionUpdatedEvent` refuses an empty or demo-only id list.
- Host prepare returns `spine_anchor_required` and writes no handoff package when work is missing or the id starts with `demo_`.

## What this does not prove

- No live signup, no live connector extract, and no production cron run.
- Demo rows in the hydration step are fixtures. They are not Spine records and they are not live proof.
- The event stream still depends on a verified Gateway session. This change does not show that stream in a browser session.
- A general projection-dependency consumer is not certified. The goal-remeasurement outbox remains the existing durable outbox. Connecting the stream does not emit `projection.updated`.
