# Organizational, personal and agent memory

Date: 2026-11-01. Status: implementation review and local fixtures; production
memory readback remains a separate acceptance step. No customer content was used
in these tests or screenshots.

## Ownership and meaning

| Kind                         | Owner and readers                                        | Current storage/read path                                                                                                                                                                                            | How information becomes shared                                                                                                                                                                                                 |
| ---------------------------- | -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Organizational memory        | The organization; authorized participants in that tenant | Pipeline's `org_memory`, read through Continuity or approved-memory consumers; shared reads admit `approved` organization scope only                                                                                 | A received record is staged for review. Approval and content checks precede shared reads. Pending records belong in Approvals, not the shared knowledge list.                                                                  |
| Personal memory              | The authenticated human, within their tenant             | `personal_memory`, selected by both tenant and authenticated user; Personal Activity, Favorites and Recent Work request this audience                                                                                | Personal content does not become organization knowledge merely because it was saved or read. Deliberate governed sharing/promotion is a separate path; this repair adds no sharing writer.                                     |
| Agent memory / AI continuity | The authenticated agent or Twin participant              | Code uses distinct participant identities (for example `twin:<user>`) for session containers, events and checkpoints. Production preflight found those tables absent; live durable agent history is not established. | Agent session history is working context. Agent-origin learning may be proposed for review; origin metadata is not publication authority. The activation drawer states that agent history is not yet available in these views. |

The three kinds are separate purposes and audiences; a shared physical database
does not merge them. Business entities and KPI facts are also distinct from these
memory stores. An app record delivered by ChatGPT is a pending organization-memory
candidate in the present receive/review path, not a personal note or saved agent
reasoning. Approval does not materialize a CRM entity or prove background sync.

## Confirmed defects repaired

1. MCP's `loadMemoryAssembly` sent a role query that Continuity correctly refuses:
   tenant membership does not establish a team/department memory grant. The Bridge
   now explicitly selects permitted organization/personal scopes and omits the
   unproven role selection. Unsupported scopes and caller-selected identities are
   rejected. Continuity's existing authority rules are unchanged.
2. Production Continuity had no private assertion binding, and a service binding
   does not manufacture a trust header. MCP now holds a named `CONTINUITY_MEMORY`
   capability targeting Continuity's `MemoryReadService`. It permits only GET
   memory assembly with a server-established tenant and participant, uses the
   existing audience guard, and disables grounding writes/mirrors. Public HTTP
   retains its assertion gate; it cannot substitute for the private capability.
3. `get_permitted_memory` previously ignored scope/category and returned merged
   facts. Web then labelled that response with the requested audience, and its
   surfaces expected a different `key/value` shape. The tool now accepts optional
   `org`, `personal` or `all` selection and category, retains each fact's scope, and
   throws on unavailable memory instead of implying a successful empty read.
4. Web's `memory.read` now uses the existing authenticated Gateway semantic facade
   with the actual session and resolved tenant. It does not use the retired TEST
   MCP default or mint a broad bridge token. The adapter rejects mixed audiences
   and translates actual stored content into the existing surface contract. It
   never invents missing values or labels organization facts as personal records.
5. Knowledge, Personal Activity, Favorites, Recent Work and the agent activation
   drawer now explain all three kinds, their audiences and the review boundary.
   The drawer explicitly says it does not display private agent session history.

## Evidence and limits

- The routed integration uses the real Bridge dispatcher, Continuity HTTP
  middleware and SQLite. It includes approved/staged organization rows, team and
  role restrictions, two humans, a separate agent participant and another tenant.
  It proves audience/category selection, no substituted principal, no unapproved
  or cross-tenant reads, missing-binding denial and unavailable-state handling.
- Web checks cover resolved membership, exact bearer/tenant forwarding, unsupported
  audiences, mixed-scope rejection, preservation of backend denial/outage status,
  and rendering of the translated source content. Existing Inbox guards remain.
- Local browser screenshots cover Knowledge at 1440 and 390 pixels, Favorites at
  390 pixels and Personal Activity at 1440 pixels. The guide is visible at every
  size; no page errors or horizontal overflow occurred. Rows are explicitly empty
  local fixtures. These screenshots do not prove live data or permissions.
- A separate test bundles the actual Continuity production configuration through
  Wrangler and uses a real workerd/Miniflare service binding. It checks private
  organization/personal reads, repeat reads, topic-only writer compatibility,
  denied alternate principals/scopes, rejected writes and refused public HTTP.
- The changed runtime sources require Continuity, MCP Connector and Web
  publication, in that order. Production preflight found `personal_memory` absent;
  the protected release adds a fresh compatible table and checks existing shapes.
  Actual memory readback is still required before claiming these paths live.

Remaining gaps are explicit: this change does not add a personal-note editor, an
agent-history browser, new role/team grants, or a general private-to-organization
sharing workflow. `apps/web/lib/core/twin-memory/store.ts` is an in-memory
development implementation, not durable memory evidence. Agent activation's
context count is derived from Business Context rows, not an agent-memory count.
The fresh personal contract admits the existing `topic` and `title` writer
variants; the reader uses their coalesced value. This does not prove a personal
write journey. Production also lacks `session_containers`, `session_events`,
`continuity_checkpoints` and `agent_memory`; this bounded host-data release does
not create them or claim agent-history persistence. No memory completeness or
live isolation claim follows from a successful public health check.

## Source references

- `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`, shared substrate and
  separate continuity definitions.
- `services/continuity/src/memory-read-authority.ts` and
  `continuity-assembler.ts`, permitted audience and storage predicates.
- `services/continuity/src/index.ts`, participant-scoped session routes.
- `services/iw-agent-runtime/src/ecosystem/memory-pipeline.ts`, agent participant
  identity; `continuity-boundary.test.ts`, routed owner and namespace tests.
- `services/mcp-connector/src/continuity-bridge.ts`, scoped semantic memory reads.
- `apps/web/lib/agents/agent-memory-candidate-stage.ts`, staged agent-origin
  candidate metadata; this is not an independent agent-memory store.
- [Current runtime ownership](../../operations/current-runtime-ownership.md).

Trace: SPINE-CTX → SPINE-UI → SPINE-VERIFY.
