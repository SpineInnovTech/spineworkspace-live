# ADR-2026-10-10-01 — Spine Network: one public MCP / Plugin distribution

**Class:** ARCHITECTURE DECISION  
**Status:** ACCEPTED — founder distribution and naming decision, 2026-10-10; runtime extensions NOT CERTIFIED  
**Supersedes:** ADR-2026-10-08-04 only in its customer-facing "two interfaces" / separate-installation packaging language. Retains its ten invariants, flow separation, operational authorities, and the Continuity Bridge as a bounded internal subsystem.  
**Authority:** `docs/canonical/00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md` §3, amended in this change.

## Decision

**One Spine Network** is marketed and discovered as the single external MCP/Plugin product connecting authorized users and hosts to **Spine Workspace**. One MCP server connection may legitimately expose **many individual MCP tools**; "one MCP" means **one installation / one endpoint / one governed public catalog**, not that every business operation is squeezed into one callable tool.

The public marketplace display names are **Spine Network**, **Spine Network MCP**, or **Spine Network Plugin**, depending on the channel's conventions. The existing machine-facing identifier `iw-spine-network` (including npm `iw-spine-network`) and `https://mcp.spineworkspace.com/mcp` remain stable; do not create duplicate domains or parallel product identities. The same distribution may be submitted to more than one host-specific marketplace as allowed by that host.

External users no longer have to distinguish, install, or choose **IW Spine Tools MCP** and **IW Continuity Bridge** as separate products.

## Internal capability groups

| Group | Owned responsibility | External availability |
| --- | --- | --- |
| **Spine business context / Work** | Entity, relationship, goals, KPIs, signals, evidence, Work and context reads | Existing governed public 29-tool catalog |
| **Continuity Bridge** | Scoped context exchange, state relay, handoff and resumption across actors, hosts and sessions | Public reads in current catalog; privileged `project_context`, `relay_state`, `handoff_agent` remain internal pending safe facade, policy and TEST proof |
| **Memory / Knowledge** | Permitted memory reads; scoped personal/AI continuity; triage and proposed promotions | Public bounded reads and proposal operations already in catalog; canonical promotion always through Pipeline |
| **Capability Fabric** | Capability discovery, eligibility and governed action preparation | Public `get_available_actions`, `prepare_action`, `get_action_plan` and approvals; internal routing and secrets never exposed |
| **Spine Twin / Orchestrator / ADK** | Host reasoning coordination, intent, delegated tasks, appropriate transport and orchestration | Public task-oriented Twin tools only; ADK, private prompts, agent runtime internals, model routing and Hermes dispatcher remain behind the facade |
| **Governance / execution** | Policy, approval, Hermes, verification and reconciliation | Requests through published tools; no direct privileged execution or canonical write bypass |

**One installed product does not imply blanket permissions or one monolithic runtime.** Each tool is discoverable only within the caller's authenticated authority and supported host profile. Risk classification, explicit consent and human approval are applied at dispatch, not just in marketplace metadata.

## Verified code snapshot (2026-10-10)

- `services/mcp-connector/src/continuity-bridge.ts` defines **29 ratified public semantic tools**; `services/mcp-connector/server.json` lists the same 29.
- The already published `iw-spine-network@1.0.0` npm / CLI distribution retains **19 legacy client tools**. It is NOT a 29-tool client until SDK/CLI parity, testing, publication and registry verification complete.
- `services/mcp-connector/src/continuity-bridge.ts` also defines **internal** Bridge operations (`project_context`, `relay_state`, `handoff_agent`, `delegate_action`) and provider/capability operations. The file shares code for historical reasons, not authority.
- `marketplace/apps/iw-spine-network.json` had only 19 entries; this change aligns the listing with the currently ratified 29 and updates public naming without prematurely advertising internal features.
- External host OAuth and cross-host handoff are not fully certified; naming and metadata alignment do not certify them.

## Safe public catalog expansion (29 + governed extensions)

Founder direction is that continuity, capabilities, memory, Spine, ADK and orchestration all be **accessible through Spine Network**. This is a scoped user-facing contract, **not** a blanket command to export internal dispatchers.

New public Bridge/orchestration calls, beyond the existing 29, require in order:

1. A ratified, typed, **task-oriented** public tool specification, including input/output minimization, provenance, purpose, actor, tenant, workspace, recipient, field scope, permission, expiry, idempotency and correlation.
2. Server-side One Access membership and capability policy check, `context:share` or other appropriate specific scope, destination/recipient authorization, risk classification and human approval for consequential actions.
3. A facade calling the existing Bridge/Capability Fabric and Hermes; it never returns secrets or runs an arbitrary ADK, internal tool, database query or model prompt supplied by an untrusted client.
4. Negative tests (cross-tenant, cross-participant, wrong-host, unapproved destination, expired/revoked grants, excessive fields, replay, missing receipt) and end-to-end TEST evidence.
5. Ratify the **new** public tool count; update the MCP implementation, runtime tools/list, scope and per-host profile filtering, `server.json`, marketplace listing, gateway-sdk, npm/CLI distribution and parity/release gates in **one reviewed change**.
6. External marketplace submission only after verified OAuth/consent, UI compatibility, provider readback and cross-host state relay.

Until those gates pass, the remote public manifest stays **29**, no invented "29+N" count is published, and `fetch_secret_refs`, arbitrary provider tooling and direct internal execution are forbidden externally.

## Entry and topology

```text
AI HOST / MCP MARKETPLACE       MARKETING DISCOVERY
            \                       /
             +-- SPINE NETWORK --+
                       |
             Host OAuth / One Auth
                       |
            Resolve tenant / Workspace
                       |
        Spine Workspace (Workbench + Twin)
                       |
           +-----------+-----------+
           |           |           |
        SPINE       CONTINUITY   CAPABILITY
        CONTEXT       BRIDGE       FABRIC
           |           |           |
           +-----------+-----------+
                       |
                 Govern / Hermes
                       |
               Observe / Reconcile
                       |
               Pipeline -> Spine
```

Host access uses only verified exposed capabilities: installing Spine Network does not reveal unrelated host credentials, plugins or private memories. Operational and canonical memory remain separately governed. Host-native embedded UI is optional per host; browser Workbench remains a supported fallback.

## Verification and deployment

This ADR documents the founder decision and source alignment. It does not authorize production publishing, a new Worker, secret rotation, DNS cutover, or a change to the existing `apps/web` / `PROJECTION_CANVAS` architecture. Implementation maturity must be stated as code → tests → deployed TEST → real host invocation → certified.
