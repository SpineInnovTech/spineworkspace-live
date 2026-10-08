# Evidence — final technology stack adoption: IW Spine Tools (MCP) + IW Continuity Bridge (2026-10-08)

Redaction-first. Records the founder's Final Technology & Architecture Stack, the naming correction, the npm registry check, and the tool-count reconciliation.

## Founder stack recorded

One Workspace. One Spine Fabric. **Two interfaces.** Governed continuity across humans, AI agents, tools, and platforms:

| Component | Responsibility |
| --- | --- |
| IW Spine Tools (MCP) | Governed access to Spine business context, knowledge, memory, Work and capabilities. |
| IW Continuity Bridge | Governed communication, context sharing, state relay, agent handoffs and continuity across tools, platforms, AI hosts and sessions. |
| Spine Fabric | Canonical business context, relationships, authority and continuity. |

**Naming correction (founder, 2026-10-08):** the second interface is **IW Continuity Bridge** — not "IW Continuity MCP". The Bridge is a communication and continuity **layer**, not merely an MCP server; it can use MCP, A2A, ACP, APIs, and events as transports. Full definition: [ADR-2026-10-08-04](../../canonical/adr/ADR-2026-10-08-04-iw-spine-tools-and-iw-continuity-bridge.md); canon §3 vocabulary amended under that ADR.

## npm registry check (registry.npmjs.org, 2026-10-08)

| Package | Registry state | Detail |
| --- | --- | --- |
| `iw-spine-network` | **Published** — `1.0.0`, created 2026-08-20T20:34:21Z, deps `@modelcontextprotocol/sdk` + `zod` | Published description is stale: "Public IW-Spine-Network entry package for the 19 governed **IntegrateWise** semantic tools" — retired brand + outdated count. Corrected republish (29 tools, current naming) is an implementation item. |
| `iw-continuity-bridge` | **Not found** (404) | No Bridge npm package exists. Publication belongs to the Bridge operationalization sequence, after distribution certification. |

Repo manifest matches: `packages/spine-network` is `iw-spine-network@1.0.0`.

## Tool-count reconciliation

| Claim | Source | Resolved |
| --- | --- | --- |
| "24 ratified public semantic tools" | founder stack document | stale snapshot |
| "exactly the 19 semantic tools" | R9 gate label | stale label |
| **29 ratified public semantic tools** | R9 enforced list (code) | **authoritative** |

Breakdown: 19 core continuity/context/action tools + 5 projection readers (ADR-2026-09-27-01: Work, Evidence, Goals, KPIs, Signals) + 5 BC-depth/governed change-analysis reads (ADR-2026-09-27-02: bundle, continuity triad, entity detail, change impact, impact summary). R9's label corrected to 29; enforced list unchanged and passing.

## Mapping to real code

| Final-stack concept | Code today |
| --- | --- |
| IW Spine Tools (MCP) | `services/mcp-connector/src/continuity-bridge.ts` `PUBLIC_CONTINUITY_BRIDGE_TOOL_DEFINITIONS` (29 tools) via the `iw-spine` gateway; npm artifact `iw-spine-network@1.0.0` |
| IW Continuity Bridge | Continuity Bridge contracts (context boundary, exchange, handoff) in `continuity-bridge.ts`, `services/gateway/src/twin-handoff.ts`, Flow C session/relay — **distribution + cross-host handoff certification pending**; no npm package |
| One logical entry | `iw-spine` gateway; legacy surfaces retired/dormant (`mcp-gateway.spineworkspace.com`, bridge script, iw-mcppool) |

## Implementation status (honest)

- IW Spine Tools (MCP): **live** (29 tools through the gateway; npm artifact published with stale metadata to republish).
- IW Continuity Bridge: **contracts exist; no npm package; distribution and end-to-end cross-host handoff not live-certified.** Operationalize with existing services — not a rebuild. Enters certification after T1–T3 (MP-13).

## Consolidated architecture (founder, 2026-10-08)

The essential design: **One Entry → One Access → Host Activation → Shared Workspace → Human and AI Work → Governed Execution → Verified Outcomes → Spine Fabric → Continuous Context.** The six canonical flow diagrams describe six connected operational flows, not six separate systems; ingestion, cognitive interpretation, execution, and memory promotion have distinct paths with distinct authorities. Ten frozen invariants (one authenticated entry; host-controlled connectivity; parallel work with separate continuity; separate truth and cognition; canonical writes through Pipeline; scoped communication; verified execution; reliable outbox propagation; no compulsory MCP hops; no duplicate authorities) are recorded in the ADR. The npm parity finding is verified in source: `iw-spine-network@1.0.0` declares **19 of the 29** ratified tools — the 10 later ADR-2026-09-27 reads are absent from the npm client.

## Flow lineage

Six pre-ADR-04 flow diagrams are preserved at `docs/canonical/adr/assets/adr-04-flow-*.png` (work allocation · ingestion pipeline · human/AI continuity · capability-first · simple loop · governed reconciliation). Their flows remain accurate as detail for the `07` redraw; their node names pre-date canon §3 (Coworker → Twin; Twin Workbench → AI Workbench), and none of them yet shows the unified entry pair — that is the delta this ADR adds.

## Not done

- `07` full-map rows not yet redrawn for the two-interface naming (sequenced documentation work).
- `iw-spine-network` metadata republish; `iw-continuity-bridge` publication (gated on certification).
- Cross-host handoff live certification. T1–T3 remain NO-GO.