# SpineWorkspace — full unified ASCII architecture map

**Class:** CANONICAL COMPANION — host entry, HCE, workbench canvas, 16-stage loop  
**Status:** CURRENT (architecture narrative)  
**Effective:** 2026-10-10 (founder upload workover)  
**Entities:** **SpineWorkspace** (product/platform) · **Spine InnovLabs** (parent org)  
**Authority:** Subordinate to [`00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md`](00-SPINEWORKSPACE-SPINEINNOVLABS-CANON.md) and [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md). If this file conflicts with `00` or a binding ADR, `00`/ADR wins — file a gap, do not reinterpret canon here.  
**Mandatory read:** After `00` and **`07`** (this file extends `07`; it does not replace it).

Host entry + Workbench + HCE + Universal Spine Fabric + governed work loop.

## Purpose

**SpineWorkspace** is the business-context workspace where humans and AI work alongside one another. The host is an entry channel and optional source of AI/capabilities — not the product owner or canonical authority. **Spine InnovLabs** is the parent company/org; platform substrate (identity, connectivity, governance, execution) sits beneath the product. One Access, HCE discovery, Spine Fabric, governance, execution, and continuity remain.

**States:** `DESIGN TARGET` ≠ `CODE PRESENT` ≠ `COMMITTED` ≠ `DEPLOYED` ≠ `EXERCISED` ≠ `CERTIFIED`. This is an architecture map, not a release certificate. **Wire status** defers to [`07` §16](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) and [`docs/TRACEABILITY.md`](../TRACEABILITY.md).

### Workover notes (2026-10-10)

| Change | Rationale |
| --- | --- |
| SpineWorkspace / Spine InnovLabs naming | ADR-2026-09-28-01; retired `integratewise.ai` as product host |
| Activation = installation state, not My Work gate | `07` §4 human entry; E2E-first My Work immediately |
| Public agent MCP: `https://mcp.spineworkspace.com/mcp` (`iw-spine`) | MCP estate frozen config (AGENTS.md) |
| §14 acceptance aligns with [`E2E-FIRST-DELIVERY-DOCTRINE.md`](../canon/E2E-FIRST-DELIVERY-DOCTRINE.md) | Founder execution priority |

===============================================================================
01. END-TO-END SYSTEM - MASTER MAP
===============================================================================

  +--------------------- ENTRY / DISTRIBUTION ------------------------------+
  |                                                                        |
  |  DIRECT WEB      CHATGPT         CLAUDE          PERPLEXITY      OTHER |
  |  Workbench       Host entry      Host entry       Host entry      hosts |
  |  session         + MCP / UI      + MCP / UI       + MCP           + MCP |
  |      |                |               |               |             | |
  |      +----------------+---------------+---------------+-------------+ |
  |                               |                                        |
  |                    Host UI only where supported                        |
  +-------------------------------+----------------------------------------+
                                  |
                          +-------v--------+
                          | MARKETPLACE /  |
                          | DIRECT ENTRY   |
                          | Install/launch |
                          +-------+--------+
                                  |
                          +-------v--------+
                          | ONE ACCESS     |
                          | Descope / OAuth|
                          | PKCE / consent |
                          | actor / tenant |
                          | workspace      |
                          | roles / grants |
                          +-------+--------+
                                  |
                          +-------v--------+
                          | ACTIVATION     |
                          | Logical tenant |
                          | + installation |
                          | state; reuse   |
                          | deployed infra |
                          | (not a gate    |
                          |  before My Work)|
                          +-------+--------+
                                  |
             +--------------------v-------------------------+
             |                SPINEWORKSPACE                |
             |    One product, multiple authorized entries  |
             |                                              |
             |  +----------------+  +--------------------+  |
             |  | HUMAN WORKBENCH|  | SPINE TWIN         |  |
             |  | Home / My Work |  | Host AI reasoning  |  |
             |  | Tasks / Inbox  |  | Contextual analysis|  |
             |  | Approvals      |  | Proposals / OODA   |  |
             |  | Communication  |  | Work with human    |  |
             |  +-------+--------+  +---------+----------+  |
             |          |                     |             |
             |          +----------+----------+             |
             |                     |                        |
             |           PROJECTION CANVAS                  |
             |     Role x Department x Industry            |
             |  Personal / Team / Organization (authorized)|
             +---------------------+------------------------+
                                   |
        +--------------------------+---------------------------+
        |                                                      |
+-------v--------------------------+    +----------------------v-------+
| HOST CONNECTED ENVIRONMENT (HCE) |    | UNIVERSAL SPINE FABRIC       |
|                                  |    |                              |
| Host adapters + connected estate |    | TRUTH: source-backed facts   |
| Tools / MCP / agents / skills     |    | CONTEXT: goals, KPI, Work   |
| Apps / workflows / events         |    | CONTINUITY: decisions/memory|
| Connector & capability discovery  |    | CAPABILITY UNDERSTANDING    |
| Authenticated ConnectionBindings  |    | Relations / provenance      |
| Discovery PROPOSES, never GRANTS  |    | One canonical logical owner |
+----------------+-----------------+    +----------------------+-------+
                 |                                           |
                 +--------------------+----------------------+
                                      |
                           +----------v------------+
                           | CAPABILITY FABRIC      |
                           | Semantic intent       |
                           | Eligible binding      |
                           | Host -> managed ->    |
                           | native fallback       |
                           | Frozen route envelope |
                           +----------+------------+
                                      |
                           +----------v------------+
                           | GOVERNANCE            |
                           | Consent / policy      |
                           | Risk / HITL approval  |
                           +----------+------------+
                                      |
                           +----------v------------+
                           | HERMES / WORKFLOWS    |
                           | Authorized dispatch   |
                           | Execution / retry     |
                           | Observe / audit       |
                           +----------+------------+
                                      |
                           +----------v------------+
                           | AUTHORIZED PROVIDER   |
                           | Host tool / MCP / API |
                           | Browser / workflow    |
                           +----------+------------+
                                      |
                           +----------v------------+
                           | READBACK / EVIDENCE   |
                           | Verify actual effect  |
                           | Reconcile with intent |
                           +----------+------------+
                                      |
                           +----------v------------+
                           | PIPELINE PROMOTION    |
                           | Governed canonical    |
                           | commit / outbox       |
                           +----------+------------+
                                      |
                                      +-----------> SPINE FABRIC
                                                    |
                                                    v
                                           PROJECTION INVALIDATION
                                                    |
                                                    v
                                           WORKBENCH + TWIN RESUME
                                                    |
                                                    v
                                                 NEXT WORK

===============================================================================
02. TWO ACCESS PATHS, ONE LOGICAL WORKSPACE
===============================================================================

 WEB / HUMAN                                       AI HOST / PLUGIN
 app.spineworkspace.com                            ChatGPT / Claude /
 lens-specific sign-in door                        Perplexity / compatible host
      |                                                    |
 Descope interactive session                    Host MCP connect / OAuth
      |                                          authorization code + PKCE
      |                                                    |
      +-------------------------+--------------------------+
                                |
                     ONE ACCESS (same gate)
                 actor + tenant + workspace + roles
                   grants + purpose + consent
                                |
              IW Spine Tools (MCP)     IW Continuity Bridge
              (capability tools)       (relay / handoff — not one bundle)
                     \                    /
                      \                  /
                       ONE ACCESS + SPINEWORKSPACE
                                |
               My Work immediately; discovery async (background)

 Important:
 - Entry host is not the product owner or the canonical authority.
 - A host can delegate only exposed capabilities within granted permissions.
 - Raw host tokens, private app connections, prompts and private host memory
   are not assumed accessible to Spine.
 - Separate hosts have separate participant continuity; bounded, governed
   continuity envelopes bridge context (not wholesale memory copying).

===============================================================================
03. INSTALL / ONBOARD / RETURN
===============================================================================

  PRE-DEPLOYED SHARED BACKEND + HOST ADAPTERS
          |
  Marketplace listing or direct browser entry
          |
  User installs / connects / signs in
          |
  Verify host token + OAuth consent / One Access
          |
  Lookup existing installation / existing tenant
          |
      +---+---------------------------------------+
      |                                           |
  EXISTING                                      NEW
      |                                           |
  Resolve tenant + grants                 Idempotent installation state
      |                                     + logical tenant/workspace
      |                                           |
      +-------------------+-----------------------+
                          |
                 Open My Work / host UI
                          |
              BACKGROUND HCE discovery
                          |
                 Incremental hydration
             instant -> operational -> deep

 Do NOT require separate application deployment per user. Backend provisioning
 is not permission to execute unverified code or expose host credentials.

===============================================================================
04. CONFIGURATION BOOT + DISCOVERY + FLOW D
===============================================================================

 GIT DECLARATIVE CONFIG                     HOST DISCOVERY (background)
 config/base, environments,               provider / object / event /
 deployments, fabric/manifests             capability / MCP / agent /
        |                                  model / health
        v                                            |
 CONFIG COMPILER                             host manifest proposals
 validate -> overlay -> refs -> invariants             |
        |                                            v
 EffectiveConfiguration                     host_discovery_sha
 env_config_sha                                      |
        |                                            |
        +----------------------+---------------------+
                               |
                  RUNTIME POLICY + AUTHORITY
                  user is never required to edit YAML
                               |
                 FLOW D - BIND BEFORE INGEST
            verified actor / tenant / consent /
              connection binding / eligibility
                               |
                 Discovery != authorization
                               |
                   Arm approved routes
                               |
                Flows A/B/C may ingest

===============================================================================
05. THE FOUR SOURCE / MEMORY FLOWS
===============================================================================

 FLOW D: BINDING (FIRST)
 Identity -> consent -> ConnectionBinding -> policy -> eligible route

 FLOW A: STRUCTURED SOURCE TRUTH
 Provider events/API -> Gateway -> Loader -> Normalizer -> semantic entity
 mapping / relationship resolution -> staging -> governed Pipeline writer
 -> Spine Truth -> invalidate views

 FLOW B: UNSTRUCTURED EVIDENCE
 Email/Docs/Chat/PDF -> authorized capture -> classify/extract/enrich
 -> evidence refs / original artifact -> governed links to Work/entities
 -> projection assembly (evidence does NOT silently overwrite truth)

 FLOW C: COGNITIVE / PERSONAL / SESSION MEMORY
 User/Twin/host interaction -> bounded operational capture -> candidate
 -> Triage -> user/policy review -> Governance -> promotion queue
 -> Pipeline -> approved organizational memory OR isolated continuity

 All 3 ingest flows use Flow D grants; all canonical writes use Pipeline.

===============================================================================
06. WORKBENCH / TWIN / PROJECTION CANVAS
===============================================================================

  +------------------ FIXED WORKBENCH CHROME ------------------------------+
  | Official Spine Logo | Global search | Workspace/domain | Notifications|
  | Actor identity | Session state | Governed nav counts                   |
  +-----------------+------------------------------------------------------+
  |                 |                                                      |
  |  SIDEBAR        |   MY WORK / ADAPTIVE WORK PROJECTION                |
  |                 |                                                      |
  |  Home           |   Scope: Personal | Team | Organization            |
  |  My Work        |                                                      |
  |  Inbox          |   KPI strip (authorized counts only)                |
  |  Tasks          |   +--------------+--------------+---------------+ |
  |  My Queue       |   | Priority Work|Recent Activity|Quick Actions  | |
  |  Approvals      |   +--------------+--------------+---------------+ |
  |  Notifications  |   | Key Context  | Goals Progress|Spine Insights | |
  |  Recent Work    |   +--------------+--------------+---------------+ |
  |  Favorites      |                                                      |
  |  Communications|   Role x Department x Industry domain views         |
  |  Personal       |                                                      |
  |  Work views     |   Context / Evidence / Actions / Approvals          |
  |                 |                               +-------------------+ |
  |                 |                               | Optional Twin Rail| |
  |                 |                               | explain / propose | |
  |                 |                               | governed actions  | |
  +-----------------+-------------------------------+-------------------+ |
  | Bottom status: context asOf / projection / identity availability      |
  +-----------------------------------------------------------------------+

  Browser -> Workbench Edge BFF -> PROJECTION_CANVAS Worker Service Binding
                      |
                      +-- query({ op: "canvas" })
                      |   verified identity + authority once
                      |   profile + composed payload + activeContext
                      |   governed navigation summary + scoped access
                      v
                  Authorized Workbench view

  Personal : only actor-authorized work and context.
  Team     : verified team membership and record permissions.
  Org      : explicitly authorized organization visibility; private data
             remains excluded. Scope request is a hint, never a grant.
  Route/domain selection NEVER widens grants.

===============================================================================
07. HOST CONNECTED ENVIRONMENT / FEDERATION
===============================================================================

        ENTRY HOST A (e.g. ChatGPT)
                |
      Exposed + delegated capabilities
                |
       HCE Discovery / Adapter
                |
          Capability registry <--- HOST B / HOST C authorized discovery
                |                            (separate grants)
          ConnectionBindings
                |
          CapabilityIntent
                |
         Resolve one eligible route
                |
        +-------+----------+-----------------+
        |                  |                 |
   Host-native        Managed provider   Native adapter
   delegated tool     independently      (exception path)
   when exposed       authorized
        |                  |                 |
        +------------------+-----------------+
                           |
                 GOVERN -> HERMES
                           |
                        Outcome

 If a tool is missing from host A:
 mark the gap -> select another authorized host/provider route -> scoped
 continuity handoff (purpose, actor, tenant, target, fields, grants, expiry)
 -> receive evidence -> governed context; NEVER scrape host-private state.

 Cross-host agent-to-agent / MCP / API / events are transport choices.
 They are not a second authorization system.

===============================================================================
08. EXECUTION / GOVERNANCE / RECONCILIATION
===============================================================================

 Human request or Twin suggestion
               |
        CapabilityIntent
               |
       Resolve eligible binding
         (route pinned)
               |
    Proposal + decision context
               |
     GOVERN: policy / risk / HITL
               |
    Authorization snapshot frozen
               |
  HERMES: execute + idempotency/retry
               |
      Owning external provider
               |
       Receipt / effect signature
               |
       Independent source readback
               |
      Verified / divergent / failed
               |
           RECONCILIATION
               |
       Pipeline governed commit
               |
          Spine Fabric update
               |
            Outbox event
               |
  Search + Context + Canvas refresh
               |
      Human + Twin next work

 Receipt/COMPLETED alone != RECONCILED. Denials are terminal. No autonomous
 Twin or host tool writes canonical business state outside Pipeline.

===============================================================================
09. MEMORY AUTHORITY / OPERATIONAL-TO-CANONICAL PROMOTION
===============================================================================

  +---------------------+  +----------------------+  +------------------+
  | PERSONAL MEMORY     |  | AGENT CONTINUITY     |  | OPERATIONAL STATE|
  | private actor scope |  | host/participant     |  | active Work/Flow |
  | contextual, bounded |  | bounded, nontruth    |  | jobs, approvals  |
  +----------+----------+  +-----------+----------+  +--------+---------+
             |                         |                      |
             +-------------------------+----------------------+
                                       |
                                   TRIAGE
                              provenance + scope
                                       |
                             Versioned candidate
                                       |
                          APPROVAL / GOVERNANCE
                                       |
                               Promotion Queue
                                       |
                            PIPELINE canonical writer
                                       |
                      +----------------v------------------+
                      |   ORGANIZATIONAL MEMORY (SPINE)   |
                      |   approved, attributed, versioned |
                      +----------------+------------------+
                                       |
                            Authorized projections
                                       |
                               Host/Workbench context

 Rule: a user's thought != AI inference != verified organizational fact.
 Do not sync raw memories between hosts or repos without purpose and scope.

===============================================================================
10. PLATFORM / OPERATIONAL OWNERSHIP BOUNDARY
===============================================================================

      SPINEWORKSPACE PRODUCT / OPERATIONAL PLANE
      apps/web + Workbench + projections + operational Work
      participant continuity + controlled context capture
                          |
               event / contract / outbox
                          |
      SHARED PLATFORM / GOVERNED AUTHORITY PLANE
      One Access, discovery contracts, capability registry,
      MCP/OAuth, Govern, Hermes, audit, canonical promotion
                          |
                 ONE LOGICAL SPINE FABRIC

 Logical ownership is authoritative, regardless of physical repository split.
 No dual-write canonical memory; no independent plugin-owned truth plane.

===============================================================================
11. RUNTIME / TRANSPORT / DATA SUBSTRATE
===============================================================================

 Browser or AI host
       |
 Cloudflare public edge: DNS/TLS/WAF/rate-limit
       |
 +------------------+--------------------+-------------------+
 |                  |                    |                   |
 WEB + Edge BFF    GATEWAY + ONE ACCESS  SPINE MCP GATEWAY   OAuth
 CF Workers Assets Worker Entrypoint     iw-spine public     issuer
                                         mcp.spineworkspace.com/mcp
 |                  |                    |                   |
 +------------------+--------------------+-------------------+
                    |
             Service Bindings / RPC
                    |
 +------------------+--------------------+-------------------+
 |                  |                    |                   |
 PROJECTION        CONTEXT-FETCH         DISCOVERY /          GOVERN
 CANVAS            CONTINUITY            CAPABILITY           HERMES
 |                  |                    |                   |
 +------------------+--------------------+-------------------+
                    |
    QUEUES / WORKFLOWS / DURABLE OBJECTS / OUTBOX
                    |
       NEON / D1 / R2 / KV / VECTORIZE / HYPERDRIVE

 NEON/Postgres : governed relational truth + contracts/memory as assigned.
 D1            : edge operational state and memory; not disposable cache.
 R2            : source artifact/evidence blobs when available.
 KV            : bounded hot state, sessions, idempotency, OAuth state.
 VECTORIZE     : retrieval candidates; similarity is not verified truth.
 DO/Workflows  : bounded durable coordination, approvals and execution.
 Hyperdrive    : pooled Postgres access from authorized Workers.
 Audit         : durable business evidence; sampled traces are not proof.

 Configuration : YAML -> EffectiveConfiguration (env_config_sha);
                 host discovery proposed separately (host_discovery_sha).
 Deployment    : Cloudflare Workers Builds by approved service/lane;
                 TEST != PROD and release promotion is governed.

===============================================================================
12. REPOSITORY MAP (LOGICAL OWNERSHIP; NO NEW PARALLEL AUTHORITY)
===============================================================================

 spineworkspace-live/
 |
 +-- apps/
 |   +-- web/                  Human Workbench + shared UI/layout
 |   +-- one-access/           identity entry surfaces
 |   +-- platform/             governance/administration console
 |   +-- mcp-servers/          host-facing MCP app surface
 |   +-- other surface apps    docs/marketing/mobile/desktop etc.
 |
 +-- services/
 |   +-- gateway/              auth trust boundary + PROJECTION_CANVAS
 |   +-- spine-mcp-gateway/    public agent MCP (iw-spine); legacy mcp-connector internal only
 |   +-- marketplace-installation/  installation lifecycle
 |   +-- workbench/            Cloudflare edge BFF/static assets
 |   +-- spine/                canonical context service
 |   +-- context-fetch/        bounded context assembler
 |   +-- pipeline/             sole governed canonical writes
 |   +-- govern/               policy + decision + approval
 |   +-- hermes/               execution + effect/reconciliation
 |   +-- connector/, mcp-pool/ capability/provider routing
 |   +-- intelligence/, continuity/, knowledge/ ...
 |
 +-- packages/
 |   +-- projection-engine/, workbench-config/, design-system/
 |   +-- capability/, context-contracts/, projection-contracts/
 |   +-- config/, config-fabric/, discovery-fabric/
 |   +-- tenancy/, auth/, memory/, handoff-adapters/, adk/
 |
 +-- config/
 |   +-- base, environments, deployment overlays
 |   +-- fabric/manifests/       reviewed bootstrap configuration
 |   +-- fabric/discovery/       proposed host discoveries
 |   +-- capabilities/, hosts/, profiles/, auth/
 |
 +-- docs/canonical/          constitutional contracts and ADRs
 +-- docs/canon/               operational architecture maps

 Host-specific plugin packages and UI adapters should reuse these contracts,
 not fork separate business-context, governance, or memory authorities.

===============================================================================
13. 16-STAGE HUMAN + AI BUSINESS WORK LOOP
===============================================================================

  01 CONNECTED SYSTEMS (host-exposed + managed + native; authorization required)
     |
  02 INGEST & DISCOVER (background, never blocks My Work)
     |
  03 PRE-PROCESS & SYNTHESIZE (classify, provenance, resolve relationships)
     |
  04 SPINE FABRIC (Truth + Context + Continuity + Capability Understanding)
     |
  05 PROJECTION & CONTEXT ASSEMBLY (role/scope/audience/policy)
     |
  06 WORKSPACES (Human Workbench + Twin; shared Work, distinct continuity)
     |
  07 WORK ALLOCATION (human, host AI, other authorized capability)
     |
  08 GOVERNANCE (risk, entitlement, review, approval, audit)
     |
  09 COMMUNICATION BRIDGE (MCP/ADK/A2A/API; no compulsory internal hop)
     |
  10 EXECUTION FABRIC (Resolver -> Govern -> Hermes; authorized route)
     |
  11 ACTION ON SOURCE SYSTEMS (source remains system of record)
     |
  12 RESULT & RE-INGESTION (receipt and readback evidence)
     |
  13 RECONCILIATION (intended vs actual; divergences explicit)
     |
  14 LOOP STATE UPDATE (status, outcomes, outbox, projection invalidation)
     |
  15 MEMORY & KNOWLEDGE (triage, verified promotion, scoped continuity)
     |
  16 NEXT WORK (rehydrate Workbench/Twin with authorized updated context)
     +--------------------------------------------------------> 01 / 05

 Outcomes: faster execution, higher-quality decisions, lower risk,
 connected teams, auditability, governed learning.

===============================================================================
14. ACCEPTANCE / PROOF LADDER
===============================================================================

 DESIGN -> CODE PRESENT -> COMMITTED -> MERGED -> DEPLOYED -> EXERCISED
                                                        |
                                                        v
                                                  CERTIFIED (TEST)
                                                        |
                                                        v
                                            Governed release decision
                                                        |
                                                        v
                                                  PROD (separate)

 REQUIRED END-TO-END TEST:
  new user/host OAuth -> One Access -> tenant -> My Work -> source context
  -> Canvas RPC -> proposal -> approval -> Hermes/provider -> source readback
  -> reconciliation/promotion -> logout/login continuity -> second-tenant denial.

 No invented receipts. No cross-tenant leakage. No reversion to parallel REST
 projection architecture. No unrelated secret rotation before acceptance.

 CURRENT STATE NOTE:
  Refresh wire posture from 07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md §16 and
  docs/TRACEABILITY.md — not from commit SHAs in this file. Merged code ≠
  exercised E2E ≠ certified PROD. E2E proof: docs/canon/E2E-FIRST-DELIVERY-DOCTRINE.md.

===============================================================================
15. TEN IMMUTABLE RULES (ABBREVIATED)
===============================================================================

  1. One authenticated logical entry; transport may vary by host.
  2. Host-controlled connections stay host-controlled.
  3. Shared business context; separated participant continuity.
  4. Source truth and cognitive inference are distinct.
  5. Pipeline alone writes canonical organizational state.
  6. Cross-host communication requires bounded authority envelopes.
  7. Execution receipt is not reconciliation proof.
  8. Reliable outbox/invalidation follows governed commits.
  9. MCP/A2A are selected transports, not required internal hops.
 10. One Spine authority; no competing memory/governance authority.

END — ARCHITECTURAL TARGET, NOT A CLAIM OF COMPLETE RUNTIME CERTIFICATION.

---

## Companion index

| Document | Use |
| --- | --- |
| [`07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md`](07-FULL-ARCHITECTURE-ASCII-MAP-AND-FLOWS.md) | Mandatory consolidation map (flows A–D, YAML boot) |
| [`docs/canon/FOUR-FLOWS-LINKING-AND-YAML-MAP.md`](../canon/FOUR-FLOWS-LINKING-AND-YAML-MAP.md) | YAML plane detail |
| [`docs/canon/STEP-BY-STEP-OPERATING-MAP.md`](../canon/STEP-BY-STEP-OPERATING-MAP.md) | Steps 1–12 user/session narrative |
| [`docs/canon/E2E-FIRST-DELIVERY-DOCTRINE.md`](../canon/E2E-FIRST-DELIVERY-DOCTRINE.md) | Prioritized acceptance journey |
| [`33-SPINE-NETWORK-MCP-CATALOG-MODEL.md`](33-SPINE-NETWORK-MCP-CATALOG-MODEL.md) | Spine Network MCP five-graph catalog (proposed families) |
