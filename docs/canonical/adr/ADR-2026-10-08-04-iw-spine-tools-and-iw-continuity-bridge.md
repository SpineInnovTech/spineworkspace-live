# ADR-2026-10-08-04 — IW Spine Tools (MCP) and IW Continuity Bridge

**Class:** ARCHITECTURE DECISION
**Status:** ACCEPTED (founder decision, 2026-10-08; naming corrected same day) — second-interface runtime certification pending
**Extends:** `00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` §3 vocabulary (this ADR is the sanctioned change instrument); ADR-2026-10-08-03 (Cloudflare substrate); the frozen MCP config architecture (one public agent gateway)
**Supersedes:** nothing — it formalizes and names the split of the existing unified MCP surface

---

## Decision

SpineWorkspace exposes **two interfaces** over the same Spine Fabric, One Access identity, and governance boundary:

| Component            | Responsibility                                                                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| IW Spine Tools (MCP) | Provides governed access to Spine business context, knowledge, memory, Work and capabilities.                                                   |
| IW Continuity Bridge | Establishes governed communication, context sharing, state relay, agent handoffs and continuity across tools, platforms, AI hosts and sessions. |
| Spine Fabric         | Maintains canonical business context, relationships, authority and continuity.                                                                  |

**The critical distinction:** IW Continuity Bridge is a **communication and continuity layer**, not merely an MCP server. It can use MCP, A2A, ACP, APIs, and events as transport mechanisms. IW Spine Tools is an MCP interface. Both share the same underlying services, One Access, governed Spine authority, and **one logical network entry** — the `iw-spine` gateway at `mcp.spineworkspace.com/mcp`. Two interfaces do **not** mean two databases, two governance systems, or two compulsory network calls.

## Factual reconciliation — the ratified public tool set is 29

The founder stack document states "a unified IW-Spine-Network MCP with 24 ratified public semantic tools". The code-enforced truth (architecture rule R9, `scripts/check-architecture-boundaries.mjs`) is:

- **29 ratified public semantic tools**: 19 core continuity/context/action tools + 5 public projection readers (Work, Evidence, Goals, KPIs, Signals — ADR-2026-09-27-01) + 5 BC-depth and governed change-analysis reads (bundle, continuity triad, entity detail, change impact, impact summary — ADR-2026-09-27-02).
- The R9 *label* ("19 semantic tools") was stale and is corrected to 29 by this ADR; the enforced list itself was already correct.

**29 is the authoritative count** until a future ratification changes the gate.

## Naming reconciliation with the existing estate

| Final-stack name | Existing implementation | Reconciliation |
| --- | --- | --- |
| IW Spine Tools (MCP) | `services/mcp-connector` continuity-bridge public tool surface, served through the `iw-spine` gateway; **npm distribution `iw-spine-network@1.0.0`** (published 2026-08-20) | **Same thing, renamed for the product vocabulary.** The 29-tool public surface is IW Spine Tools (MCP). The published npm metadata is stale — it says "19 governed **IntegrateWise** semantic tools" (retired brand + outdated count); a metadata-corrected republish (29 tools, current naming) is an implementation item. |
| IW Continuity Bridge | Continuity Bridge contracts (`continuity-bridge.ts` — context boundary, exchange, handoff), `twin-handoff`, Flow C session/relay services. **No npm package exists** (`iw-continuity-bridge` is not on the registry). | **Operationalization, not a rebuild.** Canon retired "Continuity Bridge *as the full product*" — the claim that the bridge alone constituted the product. The boundary itself is now ratified under its product name: the **IW Continuity Bridge**. Its transports include MCP, A2A, ACP, APIs, and events. npm publication belongs to the Bridge operationalization sequence, after distribution certification. |
| One logical network entry | `iw-spine` gateway (`mcp.spineworkspace.com/mcp`) | Both interfaces are served through this entry where MCP transport is used. Legacy surfaces (`mcp-gateway.spineworkspace.com`, `spineworkspace-mcp-bridge.mjs`, iw-mcppool) remain retired/dormant. No new public hosts. |

## Implementation status (honest)

- **IW Spine Tools (MCP): live** — the unified public MCP surface with 29 ratified tools is served today through the gateway, with an npm distribution artifact `iw-spine-network@1.0.0` (published 2026-08-20). That artifact's metadata is stale (retired "IntegrateWise" brand, "19 tools" description) — a corrected republish is an implementation item.
- **IW Continuity Bridge: contracts exist; no npm package; distribution and end-to-end cross-host handoff are not live-certified.** The remaining work is to operationalize and prove the second interface **using existing services** (mcp-connector continuity-bridge, continuity services, twin-handoff, Flow C) — not to rebuild continuity. Because the Bridge is transport-agnostic, its certification does not depend on any single transport.
- Cross-host handoff live-certification enters the certification sequence after T1–T3 (MP-13).

## Non-negotiables restated

- Any authorized user or tenant uses the same product path; Customer Zero is not a special architecture.
- Discovery does not grant authorization.
- Continuity transfers **bounded context and outcomes**, never unrestricted memory or credentials.
- The host keeps its existing tools; Spine maintains relationships and continuity.
- Internal service-to-service communication uses Cloudflare service bindings, queues, or direct APIs — no mandatory MCP hops.
- No new database or memory authority is introduced because another integration is connected.
- Executed is not reconciled; only independently verified and governed outcomes become authoritative business state.

## Consequences

- `00` §3 vocabulary gains the two interface terms (amended under this ADR); the "Continuity Bridge as the full product" retired-term row is reworded — the *product claim* was retired, the *boundary name* is now ratified.
- Documentation, marketing positioning, and implementation use the final product definition ("IW Spine Tools makes context and capabilities accessible; IW Continuity Bridge connects the work across tools, agents, platforms and sessions").
- The R9 label is corrected to 29; adding tools still requires a ratification ADR and a gate update.
- Cross-host handoff certification is a new MP-13 checklist item — it does not unblock T1–T3 and does not precede them.