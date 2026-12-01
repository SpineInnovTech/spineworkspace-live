---
name: spine-connectors
description: "Verify external application connections and inspect the eight Spine readiness dimensions (Connection, Discovery, Authorization, Execution, Ingestion, Persistence, Continuity, Verification). Use when auditing Integration Manager connections, running live provider probes, or distinguishing catalog listings from verified connections."
---

# Spine Connectors & Readiness

Spine distinguishes a **catalog listing** from a **verified live connection**. Only connectors that complete a real server-side read (`probeConnector`) can be marked `connected`.

## Eight Readiness Dimensions

Every tenant connection tracks eight separate checks:

1. **Connection** — Derived from stored `status` and the timestamp of the last successful read (`lastSuccessAt`). Even if stored `status === "connected"`, missing or stale `lastSuccessAt` must not be presented as freshly connected.
2. **Discovery** — Stays **Not reported** until schema/object discovery produces evidence.
3. **Authorization** — Stays **Not reported** until OAuth/token grant verification runs.
4. **Execution** — Stays **Not reported** until governed tool invocation succeeds.
5. **Ingestion** — Stays **Not reported** until records land in Spine pipelines.
6. **Persistence** — Stays **Not reported** until normalized records are persisted in Spine Fabric.
7. **Continuity** — Stays **Not reported** until cross-host context handoff is verified.
8. **Verification** — Stays **Not reported** until post-write provider readback succeeds.

## Currently Wired Live Read Paths

- **Google Drive** (`google-drive`): `GoogleDriveTools.search`
- **Google Calendar** (`google-calendar`): `GoogleCalendarTools.listCalendars`
- Unwired connectors (Gmail, Outlook, Outlook Calendar, Microsoft Teams, Composio catalog rows, MCP marketplace rows) stay in catalog / `not_connected` state without sample records.

## Guardrails

- Never enter provider credentials in browser inputs or summaries.
- Never claim an integration service or sync scheduler is running if no runtime owner is wired.
