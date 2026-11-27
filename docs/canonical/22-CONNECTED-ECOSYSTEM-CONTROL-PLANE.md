# Connected Ecosystem Control Plane: Actionable Architecture and Implementation Plan

**Status:** Canonical implementation contract  
**Authority:** Founder Canon and canonical contracts in `docs/canonical/` — extends `21-CONNECTED-ECOSYSTEM-FABRIC.md`  
**Date:** 2026-09-19

## Executive summary and assumptions

The central architectural recommendation is to **stop treating Platform Manager, Configuration Manager, Integration Manager, Activation Hub, Capability Manager, MCP Pool, AI Models/OmniRoute, Knowledge, Memory, Automation, Pipelines, Governance, Observability, and Administration as independent product silos**. They are **control functions over one logical Connected Ecosystem Fabric**.

One Auth supplies principal authority; the Connected Ecosystem contains connections, MCPs, tools, Skills, Agents, Plugins, Workflows and Automations; Capability Fabric provides semantic execution abstraction; Govern and Execution Engine control consequential execution; Spine owns operational truth; Memory owns continuity; Storage owns physical persistence; Spine Tools expose first-party governed capabilities. Perplexity MCP can discover and compose this ecosystem, but must not become the owner of identity, credentials, business truth, policy, memory authority or execution; `iw-spine` remains the governed capability gateway.

The architectural unit:

```text
                         CONNECTED ECOSYSTEM FABRIC

 Host-connected                                      IW-controlled
───────────────────                              ────────────────────
Connectors                                          Managed connectors
MCP servers                                         Managed MCPs
Host tools                                          Spine Tools
Host APIs                                           IW-native capabilities
Host agents                                         Runtime services
Host workflows
Host skills
Host automations
Plugins
        │                                                 │
        └──────────────────────┬──────────────────────────┘
                               │
                Discover · Identify · Normalise
                 Dedupe · Persist · Project
                               │
                               ▼
                     CAPABILITY GRAPH
                               │
         ┌─────────────────────┼─────────────────────┐
         │                     │                     │
         ▼                     ▼                     ▼
    Configuration         Integration           Activation
      function              function             function
         │                     │                     │
         └─────────────────────┼─────────────────────┘
                               │
                               ▼
                     Active Runtime Projection
                               │
               ┌───────────────┴───────────────┐
               ▼                               ▼
       CognitiveIntent                  CapabilityIntent
               │                               │
           OmniRoute                    Capability Resolver
               │                               │
             Model                  One Auth + Governance
                                               │
                                             Execution Engine
                                               │
                                  MCP / Connector / Tool
                                               │
                                           External
                                               │
                                     Observe / Reconcile
                                               │
                                               ▼
                                            SPINE
```

**"Single fabric" does not mean "single database" or "single service".** It means one semantic identity model, one graph of objects and relationships, one lifecycle model, one event vocabulary, one principal model, one capability abstraction and one runtime projection model — one logical catalogue, many authoritative registries.

### Seven hard invariants

| Invariant | Architectural consequence |
|---|---|
| **One ecosystem identity per logical object** | Managers cannot create their own incompatible connector/Skill/Agent identities. |
| **One semantic capability namespace** | Agents and Skills request `crm.account.read`, not Salesforce/GitHub/MCP topology. |
| **One principal boundary** | One Auth supplies tenant/workspace/user/role authority everywhere. |
| **Credentials are references, never graph values** | Agents, Twin, Skills, Plugins and clients never receive vendor secrets. |
| **Persist broadly; activate narrowly** | Being discovered/installed/connected does not mean appearing in every runtime. |
| **Twin/Agents do not choose providers** | Capability Resolver chooses execution binding; OmniRoute separately chooses model compute. |
| **Execution is not completion** | Govern → Execution Engine → provider → Observe → Reconcile → Spine is the consequential-action lifecycle. |

### Assumptions

`iw-spine` remains the single public governed capability gateway; the `/mcp/{server-id}` gateway continues to project the HTTP subset of `mcp-global.json`; stdio/self/disabled/deprecated entries remain excluded; vendor credential placeholders resolve server-side; `MCP_CACHE` is hot proxy telemetry; and the Perplexity Web OmniRoute connection remains a browser-session-backed Customer Zero route.

One Auth can issue or validate a principal containing at least `tenant_id`, `workspace_id`, `subject_id`, roles/scopes and session/workload identity; the platform remains predominantly Cloudflare Workers-based; no requirement exists to migrate every existing registry into one physical store before the new control plane can operate.

MCP `2026-07-28` retired the `initialize`/`initialized` handshake and protocol-level sessions for modern clients, added `server/discover`, and requires self-describing requests; official SDKs support older handshake-era clients concurrently. A production gateway therefore supports **modern discovery first and legacy `initialize` compatibility**.

## Unified fabric and capability graph

### Canonical graph model

Do **not** make `Integration Manager.connector`, `Activation Hub.connector`, `MCP Pool.server` and `Capability Manager.provider` separate identities for the same connection.

```text
ecosystem_resource
        │
        ├── capability
        ├── binding
        ├── credential_binding
        ├── provenance
        ├── health_observation
        ├── config_revision
        └── activation_projection

ecosystem_resource ─── resource_edge ─── ecosystem_resource
```

Core identity:

```text
resource_id          immutable ULID/UUID
logical_key          stable semantic key
kind                 connector | mcp_server | tool | skill | agent | ...
namespace            global / tenant / workspace / plugin
tenant_id            nullable only for trusted global catalogue resources
workspace_id         nullable
version
ownership_mode       host_connected | host_controlled | iw_native
lifecycle_state
activation_state
health_state
config_revision
provenance_id
created_at
updated_at
revision
```

### Key entities

| Entity | Canonical purpose | Key attributes | Typical relationships | Authority |
|---|---|---|---|---|
| **Ecosystem Resource** | Stable identity for anything discoverable/manageable | `resource_id`, `logical_key`, `kind`, tenant/workspace, version, owner, lifecycle, provenance | Root of all graph edges | Connected Ecosystem |
| **Capability** | Semantic **WHAT** | semantic key, input/output schema, side-effect class, risk class, approval class, version | `IMPLEMENTED_BY`, `REQUIRED_BY`, `ALLOWED_FOR` | Capability Fabric |
| **Binding** | Concrete way to satisfy a capability | binding ID, ownership mode, endpoint ref, transport, scopes, auth ref, health, priority, residency | `BINDS capability TO resource` | Integration Manager |
| **Connector** | External-system integration | provider, connector kind, sync modes, webhook/events, write-back support | `PROVIDES tool`, `IMPLEMENTS capability` | Ecosystem/Integration |
| **MCP Server** | MCP protocol endpoint/runtime | transport, endpoint ref, supported MCP revisions, discovery fingerprint, health | `PROVIDES tool/resource/prompt` | MCP Pool |
| **Tool** | Concrete callable operation | name, schemas, read/write class, idempotency semantics, transport metadata | `IMPLEMENTS capability` | Source registry |
| **Skill** | Reusable **HOW** | manifest version, applicability, required context/capabilities, output contract | `REQUIRES capability`, `USED_BY agent` | Skill registry |
| **Agent** | Responsibility-bearing worker | role/domain, authority, allowed Skills/capabilities, memory scope, delegation rules | `USES skill`, `DELEGATES_TO agent` | Agent registry |
| **Plugin** | Packaging/distribution | package ID/version, publisher, signatures/trust, dependencies | `PACKAGES skill/agent/workflow/...` | Plugin registry |
| **Workflow** | Explicit **SEQUENCE** | states/steps, transitions, approval points, retry semantics | `CALLS skill`, `REQUIRES capability` | Workflow registry |
| **Automation** | **WHEN** execution begins | trigger, condition, target, schedule/event subscription | `TRIGGERS workflow/agent/work` | Automation runtime |
| **Model Provider / Model** | Cognitive execution option | abilities, context limits, modalities, health, cost class, privacy class | `SATISFIES cognitive capability` | OmniRoute |
| **Knowledge Source** | Searchable evidence source | source type, index ref, visibility, freshness, provenance | `INDEXED_IN`, `READABLE_BY` | Knowledge service |
| **Memory Source** | Continuity store/projection | memory class, subject scope, promotion status, retention | `ABOUT entity/work`, `STORED_IN` | Memory Fabric |
| **Storage Binding** | Physical persistence locator | store type, region, logical bucket/db/index; **never credentials** | `PERSISTS resource` | Platform infrastructure |
| **Spine Tool** | IW-native governed operation | capability, schemas, risk, governance requirement | `IMPLEMENTS capability` | Spine Fabric |
| **Credential Binding** | Reference to secret authority | provider/path/ref, secret names, lease/expiry, key version, rotation state | `AUTHORIZES binding` | Vault/Infisical |
| **Provenance** | How the system knows an object exists | discoverer, source fingerprint, manifest hash, observed time, confidence, verification | `PROVES resource/version` | Ecosystem |
| **Activation Projection** | Minimal runtime surface for one Work/context | principal, Work ID, selected Agents/Skills/capabilities/bindings, expiry, config revision | `ACTIVATES resource` | Activation Hub |

Controlled edge vocabulary:

```text
PROVIDES  IMPLEMENTS  REQUIRES  PACKAGES  BINDS_TO  AUTHORIZED_BY
AVAILABLE_TO  DELEGATES_TO  TRIGGERS  READS  WRITES  PERSISTS_IN
ROUTES_TO  PROJECTS_AS  DERIVED_FROM  SUPERSEDES
```

### Lifecycle needs multiple independent dimensions

```text
Discovery:
  discovered → identified → verified → normalized → registered

Connection:
  unconfigured
  auth_required
  authenticated
  available
  degraded
  revoked
  disabled
  deprecated

Activation:
  dormant
  eligible
  activating
  active
  cooling
  failed

Health:
  unknown
  healthy
  degraded
  unhealthy
  quarantined
```

Every transition carries `event_id`, `tenant_id`, `actor`, `resource_id`, old/new state, reason, correlation/causation IDs and config revision.

### Deduplication must preserve alternatives

```text
Same tenant + endpoint + provider identity
→ connection duplicate

Same package ID + version + publisher
→ package duplicate

Same manifest/source fingerprint
→ discovery duplicate

Different tools with equivalent business meaning
→ map to ONE semantic capability,
  but preserve BOTH bindings
```

### Provenance is first-class

```json
{
  "discovered_by": "perplexity-mcp",
  "discovery_method": "mcp.server/discover",
  "source_resource_id": "mcp:github",
  "manifest_hash": "sha256:...",
  "source_fingerprint": "sha256:...",
  "observed_at": "2026-09-19T...",
  "verified": true,
  "normalizer_version": "cap-normalizer@...",
  "config_revision": "..."
}
```

The graph stores only credential **references** (`credential_ref`, lease metadata, required variable names). Workers secrets — not Wrangler `vars` — carry sensitive values; required-secret declarations make deployments fail when bindings are absent.

## Control-plane contracts and event flows

Managers are **logical API/function boundaries**, not individually deployed microservices. The anti-pattern is fourteen separate manager databases with duplicated identities; the pattern is shared ecosystem APIs over one Connected Fabric with relational state + event backbone.

### Responsibility and API map

| Control function | Owns | Does **not** own | API surface | Principal events |
|---|---|---|---|---|
| **Platform Manager** | Unified tenant/platform read model, readiness, entitlement-composed state | Separate resource truth | `GET /control/ecosystem`, `/readiness`, `/health`, `/platform-state` | consumes all; `platform.readiness.changed` |
| **Configuration Manager** | Desired-state revisions and effective config | Connection credentials/runtime state | `GET/POST /control/configs`, `/configs/effective`, `/configs/{scope}/revisions`, `/publish` | `config.revision.published`, `config.rollback.requested` |
| **Integration Manager** | Discovery, external bindings, OAuth/auth refs, sync, health, resync, revocation | Semantic business meaning | `/integrations/discover`, `/bindings`, `/bindings/{id}/auth`, `/resync`, `/health` | `resource.discovered`, `binding.authenticated`, `binding.health.changed`, `binding.revoked` |
| **Activation Hub** | Runtime readiness and minimal active projection | Capability ontology or credentials | `/activation/plan`, `/activation/apply`, `/runtime/{work_id}`, `/deactivate` | `activation.planned`, `activation.applied`, `activation.expired` |
| **Capability Manager** | Semantic capability graph and resolution candidates | Raw secret resolution | `/capabilities/search`, `/describe`, `/bindings`, `/resolve` | `capability.mapped`, `capability.binding.changed` |
| **MCP Pool** | MCP discovery/compatibility/proxy/invocation/health | Business authorization or capability semantics | `/mcp`, `/mcp/{server-id}`, internal discovery/health | `mcp.discovered`, `mcp.call.started/completed/failed` |
| **OmniRoute** | Cognitive capability matching and model/provider routing | Agent/Twin identity; external actions | `/intelligence/route`, `/routes/explain`, `/providers/health` | `model.route.selected`, `model.fallback`, `model.call.completed` |
| **Knowledge** | Index/search/context capabilities | Canonical business truth | Capability endpoints and indexing pipelines | `knowledge.indexed`, `knowledge.stale` |
| **Memory** | Continuity, recall, promotion | Provider topology; business truth | `memory.search`, `memory.submit`, `memory.promote` | `memory.promoted`, `memory.expired` |
| **Automation** | Trigger/condition/target execution | Business logic in Skills/Workflows | `/automations`, `/trigger`, `/runs` | `automation.triggered`, `automation.run.*` |
| **Pipelines** | Load/normalize/map/validate/enrich/sync/index/publish | Business decision authority | `/pipelines`, `/runs`, `/checkpoints` | `pipeline.run.*`, `entity.normalized` |
| **Governance** | Policy decisions, approvals, risk, compliance evidence | Provider execution | `/policy/evaluate`, `/approvals`, `/decisions` | `policy.decision`, `approval.*` |
| **Observability** | Logs/metrics/traces/usage/health projections | Operational source of truth | `/observability/*`, internal telemetry exporters | consumes all operational events |
| **Administration** | Permission-aware management projection | A second control plane | UI/API façade over One Auth + control functions | administrative actions → audited events |

### Event envelope

```json
{
  "event_id": "evt_...",
  "event_type": "binding.health.changed",
  "event_version": 1,
  "occurred_at": "2026-09-19T00:00:00Z",
  "tenant_id": "ten_...",
  "workspace_id": "ws_...",
  "principal_id": "usr_or_workload_...",
  "resource_id": "res_...",
  "work_id": "work_...",
  "correlation_id": "corr_...",
  "causation_id": "evt_previous_...",
  "trace_id": "...",
  "config_revision": "cfg_...",
  "schema_revision": "eco-v1",
  "payload": {},
  "payload_hash": "sha256:..."
}
```

Queue consumers must be idempotent — delivery is at-least-once; enforce event IDs and write idempotency keys at the durable store.

### Discovery → persist → activation

```mermaid
sequenceDiagram
    autonumber
    participant H as Host / Marketplace / Perplexity Discovery
    participant IM as Integration Function
    participant OA as One Auth / Vault
    participant CM as Capability Function
    participant ECO as Connected Ecosystem Fabric
    participant CFG as Configuration Function
    participant PM as Platform Projection
    participant AH as Activation Hub
    participant RT as Active Runtime Projection

    EE->>IM: Discover MCP / Connector / Plugin / Skill / Agent / Workflow
    IM->>IM: Fingerprint + identify + normalize
    IM->>ECO: Lookup source/manifest fingerprint
    ECO-->>IM: Existing identity or new resource_id

    opt External authorization required
        IM->>OA: Establish/verify provider binding
        OA-->>IM: credential_ref + scopes + expiry only
    end

    IM->>CM: Submit discovered tools/resources/requirements
    CM->>CM: Map tools to semantic capabilities
    CM->>ECO: Persist resources + edges + provenance + binding refs

    ECO-->>CFG: resource.registered / capability.mapped
    CFG->>ECO: Publish desired-state revision
    ECO-->>PM: Project tenant ecosystem/readiness

    AH->>ECO: Plan for principal + Work + policy + health
    ECO-->>AH: Eligible Agents/Skills/capabilities/bindings
    AH->>RT: Materialize minimal active projection
    RT-->>PM: activation.applied
```

Discovery does **not** immediately put every object into the Twin or every Agent's context. Discovery persists knowledge; Activation Hub creates a Work-specific projection — "persist broadly, load only what is needed."

For MCP specifically, `2026-07-28` servers expose capabilities via `server/discover`; list responses provide cache hints, and the protocol is stateless at its core.

### Runtime activation → resolution → reconciliation

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant T as Twin
    participant AH as Activation Hub
    participant A as Delegated Agent
    participant OR as OmniRoute
    participant M as Model
    participant CR as Capability Resolver
    participant OA as One Auth
    participant G as Govern
    participant EE as Execution Engine
    participant MP as MCP Pool / Connector / Spine Tool
    participant P as Provider
    participant R as Observe + Reconcile
    participant S as Spine

    U->>T: Express Work / intent
    T->>AH: Request active runtime projection
    AH-->>T: Relevant Agents + Skills + capabilities + memory refs
    T->>A: Delegate bounded responsibility

    A->>OR: CognitiveIntent(abilities, context, latency, policy)
    OR->>OR: Match primary / standby / fallback
    OR->>M: Execute cognitive task
    M-->>A: Analysis / plan / structured result

    A->>CR: CapabilityIntent(semantic capability, args, Work)
    CR->>OA: Verify principal + tenant + scopes
    OA-->>CR: Effective authority
    CR->>CR: Filter bindings by health/policy/config
    CR->>G: Proposed consequential action + selected binding
    G-->>CR: Allow / deny / approval-required

    alt Allowed or approved
        CR->>EE: Execute authorized intent
        EE->>MP: Invoke chosen MCP / connector / Spine Tool
        MP->>P: Inject provider credential server-side
        P-->>MP: Provider result
        MP-->>EE: Invocation result + evidence metadata
        EE->>R: Observe intended effect
        R->>P: Verify provider state where needed
        P-->>R: Observed state
        R->>S: Reconcile outcome + evidence
        S-->>A: Updated business context
        A-->>T: Findings / outcome / evidence
        T-->>U: Unified response
    else Denied
        CR-->>A: Policy denial + safe reason
        A-->>T: Unable / approval needed
        T-->>U: Explain next authorised step
    end
```

The Twin remains the user's coordinator; Agents are delegated responsibilities; Agent and Twin identities are not model identities; model routing occurs automatically through OmniRoute; external actions resolve separately through the Capability Fabric.

## Security, integration and credential boundaries

### Credential architecture

```text
Agent / Twin / Skill / Client
          │ semantic request only
          ▼
Capability / MCP gateway
          │
          ▼
     credential_ref
          │
    ┌─────┴─────────────────────────────┐
    │                                   │
Worker secret / Secrets Store      Infisical / Vault
bootstrap/service identity         provider credential
    │                                   │
    └──────── just-in-time resolution ──┘
                        │
                        ▼
                  outbound request → vendor
```

Favour short-lived machine identity over static bootstrap credentials wherever possible (Infisical machine identities; Vault leases/TTL/renewal/revocation).

### Cache rule (corrected)

The earlier resolver (`Worker secret → KV cache ~5min → Infisical fallback`) is **not** permitted to place raw vendor credentials in the shared `MCP_CACHE` namespace. KV is eventually consistent and not a secrets store.

```text
BEST
Vault/Infisical short-lived secret/lease
       ↓
process/request memory only

ACCEPTABLE WHEN REQUIRED
dedicated SECRET_CACHE
       ↓
very short TTL
tenant + binding namespacing
encrypted envelope
no list/search exposure
never same namespace as telemetry

DO NOT
raw vendor secret in:
ecosystem graph
MCP_CACHE audit namespace
agent context
logs
traces
error bodies
generated config
```

Where coordinated mutable state is unavoidable, Durable Objects provide per-object transactional strongly consistent storage — but the ideal remains avoiding persistent secret caching entirely.

### Fail closed

Deny execution when any is true:

```text
credential reference missing
required ${VAR} unresolved
vault unavailable AND no valid permitted lease/cache exists
credential expired / revoked
tenant mismatch / workspace mismatch
requested scope not granted
binding disabled/quarantined
provider redirect leaves approved origin
policy decision missing
audit precondition fails for high-risk action
```

Never fall back from a missing tenant credential to a global/provider credential unless the binding is explicitly an IW-managed global service with policy authorising it.

Apply Vault-style audit strictness to P0/high-risk writes and approvals: when no audit device can persist the record, refuse the request. Classified low-risk reads may follow a documented degraded-mode policy.

### Tenant and workload isolation

Never infer trust from "inside Cloudflare", "behind ngrok", "local" or "inside the mesh". Every binding, activation plan, memory object, config revision, audit event and capability resolution carries tenant scope from the verified One Auth principal — not from a user-controlled request field. Workload identity and mTLS are defence-in-depth for non-Workers host runtimes.

### Hot telemetry versus durable audit

`mcp:proxy:*` records in `MCP_CACHE` are **hot operational telemetry** — not the authoritative ledger (KV is eventually consistent).

```text
MCP_CACHE / KV   = recent health, fast status, dedupe hints, read-optimised summaries
D1 durable audit = authoritative proxy/action event rows
R2 archive       = periodic audit exports / large evidence blobs
```

Durable audit row:

```text
event_id · occurred_at · tenant_id · workspace_id · principal_id
workload_id · work_id · resource_id · binding_id · server_id
capability_id · mcp_method · tool_name · policy_decision_id
approval_id · credential_ref_id (NOT secret) · credential_source
credential_version · status · error_class · latency_ms
upstream_status · missing_variable_names (never values)
correlation_id · causation_id · trace_id
request_hash · response_metadata_hash
```

Partition D1 audit by tenant/time — a single D1 database is single-threaded and capped at 10 GB. For tamper evidence add an application-level hash chain or signed periodic checkpoints exported to a separate security destination; mutable SQL alone is not an immutable compliance ledger.

### Host-connected versus host-controlled

| Property | Host-connected | Host-controlled | IW-native |
|---|---|---|---|
| Runtime owner | Customer/host | SpineWorkspace | SpineWorkspace |
| Vendor credential owner | Usually customer/host | IW-managed tenant binding | None or internal service identity |
| Examples | Customer MCP, internal API, n8n, host Agent | Salesforce connector, managed GitHub MCP | Spine Tools |
| Capability layer | Same semantic graph | Same | Same |
| Governance / Reconciliation | Same | Same | Same |
| Client sees secret? | No | No | No |

> **Ownership changes where execution and credential custody live; it does not change the semantic capability, governance, audit or reconciliation contract.**

### MCP proxy rules

The `/mcp/{server-id}` mechanism is **backplane infrastructure**:

1. Route only to registry-approved HTTP upstreams; never accept arbitrary target URLs.
2. Exclude self, disabled, deprecated and stdio entries.
3. Keep `/mcp`, `/mcp/discover`, `/mcp/tools`, `/mcp/connector/*` and future reserved namespaces outside the dynamic ID space.
4. Authenticate before exposing sensitive server existence; authenticated unknown ID → `404`.
5. Resolve `${VAR}` / `${env:VAR}` only inside the trusted gateway.
6. Strip provider authorization headers and sensitive headers from upstream responses, logs and exception bodies.
7. Revalidate redirect destinations; never forward credentials across origins.
8. Request-size limits, timeouts, rate limits, per-binding concurrency budgets.
9. Correlate every request with tenant/principal/Work/trace/audit IDs.
10. Enforce modern MCP header/body consistency (`2026-07-28` method headers, stateless) plus handshake-era compatibility.
11. Agent/Skill business logic stays on semantic capabilities; direct `/mcp/{id}` addressing is compatibility/backplane plumbing.
12. Never return the resolved vendor credential to an MCP client.

ngrok remains transport — never identity or policy authority.

### Rotation

Dual-phase for credentials supporting overlap:

```text
mint NEW → publish version N+1 → canary provider calls
→ switch active reference → observe → revoke OLD
```

Credentials that have appeared in terminal/chat transcripts are **P0 rotation work**.

## Storage, operations and observability

### Storage mapping

| Data class | Store | Notes |
|---|---|---|
| Ecosystem resource graph, bindings, config/provenance | **D1** initially; Neon/Postgres optional | Indexed, tenant/global partitioned; graduate graph-heavy workloads only when justified |
| Complex cross-tenant catalogue/analytics | **Neon/Postgres** | Optional authoritative shared catalogue; pgvector available |
| Compiled effective config, route tables, hot health | **KV** | Projection/cache only; never sole authority |
| Activation lock/state, per-Work coordination | **Durable Objects** | `workspace_id`/`work_id`/binding-scoped coordination |
| Audit ledger | **D1**, partitioned | Authoritative rows; archive old partitions |
| Evidence, documents, manifest snapshots, cold exports | **R2** | Blob authority with metadata indexed elsewhere |
| Knowledge embeddings | **Vectorize or pgvector** | Tenant filtering + freshness lifecycle; vectors are never canonical truth |
| Memory | **D1/Postgres metadata + R2 bodies + vector index** | Memory Fabric owns promotion/retention semantics |
| Credentials | **Workers Secrets/Secrets Store + Infisical/Vault** | Never KV/D1 ecosystem values |
| High-cardinality usage | **Analytics Engine + logs/traces** | Not canonical business truth |

D1 Sessions provide sequential consistency / read-your-own-writes for read-after-write paths (Activation Hub, Platform Manager). Workers version deployments do **not** version D1/KV/R2/DO state — use backward-compatible expand/contract migrations.

### Workspace onboarding

```text
One Auth identity → tenant/workspace created → config profile resolved
→ existing host ecosystem discovered → Integration bindings
→ initial sync / Pipelines → normalize + dedupe + capability map
→ Spine hydration → Knowledge indexing → Memory bootstrap
→ Agent/Skill/Workflow readiness evaluation → health verification
→ READY | PARTIAL | BLOCKED
```

Onboarding establishes what is **eligible** — it does not enable every connector in every Agent.

### Perplexity Web resync

Browser-session-backed `perplexity-web` is a separate host-session binding from official Perplexity API providers (the API services are contractually distinct from the website/Enterprise Pro products).

```text
daemon Vault → read session material inside process
→ validate required material exists
→ write directly into OmniRoute encrypted provider store
→ no stdout / no temp plaintext
→ probe auto route → probe one named route
→ healthy → activate | failed → degraded → OmniRoute fallback
```

Implemented: `scripts/maintenance/pplx-web-resync.mjs`. Permissible output:

```json
{
  "connection": "d5b29620",
  "provider": "perplexity-web",
  "status": "healthy",
  "credentials_updated": true,
  "secret_values_logged": false,
  "probes": [
    {"route": "pplx-auto", "status": "ok"},
    {"route": "pplx-sonnet", "status": "ok"}
  ]
}
```

No cookie values, session-token prefixes or `cf_clearance` fragments are ever emitted.

### Health model

```text
L0  endpoint reachable
L1  protocol-compatible
L2  authenticated discovery/list
L3  expected capability present
L4  harmless read works
L5  reconciled canary operation works   # only where safe
```

For MCP, L1/L2 prefer `server/discover` and `tools/list`; legacy `initialize` remains a compatibility test.

### Observability contract

One trace/correlation lineage per operation:

```text
user request → Twin → delegated Agent → OmniRoute call
→ CapabilityIntent → resolver → policy decision → Execution Engine
→ MCP/connector call → provider → reconciliation → Spine update
```

MCP `2026-07-28` documents W3C Trace Context propagation in `_meta`; Workers provides OTel-compatible logs/metrics/tracing.

| Domain | Key signals |
|---|---|
| Discovery | resources discovered, duplicate ratio, normalisation failures, provenance age |
| Integration | auth success/failure, expiry horizon, sync lag, provider error rate |
| Activation | planning latency, projection size, blocked reason, stale config revision |
| Capability | resolution success, no-binding, denied, fallback-binding frequency |
| MCP | calls by server/method/tool, p50/p95/p99, HTTP/JSON-RPC errors |
| Credentials | resolver source, cache hits, vault errors, expired/revoked refs — never values |
| Governance | allow/deny/approval rates, approval latency |
| Reconcile | confirmation rate, lag, accepted-but-unconfirmed count |
| OmniRoute | provider/model route, fallback rate, token use, latency, cost |
| Automation | triggers, retries, idempotent duplicates, DLQ depth |
| Pipeline | checkpoint age, rejected records, indexing lag |
| UX | Work-to-first-useful-response, approval-to-confirmed-outcome |

Queue DLQs for exhausted async processing; alert on DLQ growth.

### Cost controls

Cost is a policy dimension. Model layer: requirements + latency + privacy + context + tenant/Work budget → eligible models → lowest-cost satisfying route → primary → standby → fallback. Ecosystem layer: cache stable discovery projections per server cache hints (`ttlMs`, `cacheScope`). Database layer: index D1 queries; monitor rows read/written (billing is per row-operation).

## OmniRoute and administration UX

### Capability-first model routing

Agents/Twin issue a `CognitiveIntent` — abilities, context, latency, policy — never a vendor model name (except authorised admin/debug pins):

```json
{
  "intent": "cognitive",
  "task_class": "orchestrate",
  "requirements": {
    "reasoning": "high", "long_context": true, "delegation": true,
    "structured_output": true, "tool_reasoning": true,
    "coding": false, "vision": false
  },
  "constraints": {
    "privacy": "tenant-policy", "latency_class": "interactive",
    "budget_class": "standard"
  }
}
```

Routing: hard capability filter → policy filter → health filter → context feasibility → privacy/residency → budget → rank → PRIMARY → STANDBY → ALTERNATE/LOWER-COST → LAST-KNOWN-GOOD → LOCAL/OFFLINE where permitted. Model identity never becomes Agent or Twin identity.

### Route policy is configuration

```yaml
model_routing:
  default_strategy: capability_first
  policies:
    twin_orchestration:
      requires: { long_context: true, orchestration: true, delegation: true }
      primary_pool: [{ class: frontier-orchestrator }]
      standby_pool: [{ class: long-context-generalist }]
      max_cost_per_call: tenant-policy
      fallback: { allow_local: true }
    coding:
      requires: { coding: strong, structured_output: true }
    research:
      requires: { research: true, citations: true, long_context: preferred }
```

Model names live in the provider catalogue/compiled route projection — never in Agent manifests.

### Admin placement

The Workbench exposes `Work · Intent · Evidence · Proposal · Approval · Outcome` — not model/MCP/provider selectors. Model controls live under **Platform/Administration** (provider allow/deny, capability declarations, route policies, budgets, benchmarks, experimental pins, tenant overrides). Administration is a projection over One Auth + control functions — never another authority.

## Migration, probes and rollback

### Migration from isolated managers

Contract-first → shadow-write → compare → canary → cut over:

1. **Freeze canonical IDs/schemas** — `ecosystem_resource`, `resource_edge`, `binding`, `capability`, `provenance`, `credential_binding`, lifecycle enums, event envelope.
2. **Unified read/write library** — adapters to/from canonical representation; no physical moves yet.
3. **Backfill with provenance** — import all registries; preserve old IDs as aliases.
4. **Semantic dedupe** — separate true duplicates from alternate bindings; nothing deleted for mapping to one capability.
5. **Shadow-write mutations** — old paths remain authority; every mutation also writes the fabric contract.
6. **Comparison jobs** — per tenant, old vs unified projection parity.
7. **Platform Manager to new read projection** — first consumer.
8. **Integration Manager mutations canonical** — old APIs become compatibility projections.
9. **Configuration Manager to revisioned desired state** — compile effective projections.
10. **Activation Hub in explain/shadow mode** — current vs proposed runtime surface; no execution change until parity.
11. **Switch Capability Resolver** — Agents/Skills request semantic capabilities.
12. **Modernise MCP Pool** — `2026-07-28` + legacy compatibility; direct routes become backplane.
13. **OmniRoute to CognitiveIntent** — remove hard-coded model choices.
14. **Cut over tenant by tenant with feature flags** — keep `legacy_control_plane=true` rollback until stable.

### MCP production probes

Modern discovery (`2026-07-28`):

```bash
curl -sS -X POST "https://mcp.spineworkspace.com/mcp" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: server/discover" \
  -d '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{},"io.modelcontextprotocol/clientInfo":{"name":"iw-prod-probe","version":"1.0.0"}}}}'
```

Modern `tools/list`: same envelope with `Mcp-Method: tools/list` and method `tools/list`.

Legacy compatibility check (`initialize`, `protocolVersion: 2025-11-25`) must also pass.

Proxy assertions:

```text
disabled ID                   → not routable
deprecated ID                 → not routable
self ID                       → not routable
stdio ID                      → not cloud-proxied
reserved path                 → cannot be shadowed by server ID
missing ${VAR}                → deny; no upstream request
revoked credential            → deny
wrong tenant                  → deny
insufficient scope            → deny
provider 302 to unknown host  → credential not forwarded
upstream error                → credential absent from response/log
write retry                   → same idempotency key
```

### Deployment canary

`wrangler versions upload` → `wrangler versions deploy` gradual split:

```text
0% + direct version probe → internal/customer-zero cohort
→ low percentage → broader → 100%
```

Stable tenant/workspace version-affinity key for multi-request workflows during split.

### Rollback

Code: stop percentage → previous version to 100% → mark new version quarantined.
Graph/config: publish previous config revision → rebuild KV projections → expire new activation projections.
Database: **forward-fix**, expand → dual read/write → canary → cut over → remove old fields later (Worker versions don't roll back state).
Credential: never reactivate a compromised secret — rotate again or move to a valid overlapping credential.

## Roadmap and priority security controls

### Prioritised roadmap

| Milestone | Effort | Deliverable | Acceptance |
|---|---:|---|---|
| **Canonical fabric contract** | M | Resource/edge/binding/provenance schemas, lifecycle enums, event envelope, ID/alias policy | All existing types representable without losing current IDs |
| **Shared graph + projections** | L | D1 ecosystem core, compiled KV projections, backfill adapters | Registries imported; no secret values; dedupe report; counts reconcile |
| **Security + Integration convergence** | L | Canonical bindings, vault refs, fail-closed resolver, durable audit | Wrong tenant/scope/revoked/missing all deny; no creds in logs/KV/graph |
| **MCP Pool modernisation** | M/L | `2026-07-28` + legacy compat, health levels, proxy rules | discover/list/initialize + negative probes pass |
| **Activation Hub projection** | XL | Work/principal-scoped active projection | Twin sees only relevant surface; reproducible from config revision |
| **Semantic capability cut-over** | XL | Agents/Skills use CapabilityIntent | Representative flows run without provider names; binding switch without Agent changes |
| **OmniRoute capability routing** | L | CognitiveIntent schema, route policy | No required model picker; route explanations recorded; compliant fallback |
| **Unified observability + reconciliation** | L | End-to-end trace/audit/reconcile | One correlation ID spans Twin→model→capability→provider→reconcile |
| **Administration projection** | M/L | Permission-aware control UI | No separate Admin data model; audited revisions |
| **Legacy manager retirement** | L | Remove duplicate registries/mutation paths | No production writes to old stores |

### Immediate order

```text
Canonical graph/event contract
→ credential + tenant + durable-audit hardening
→ shared ecosystem graph / shadow writes
→ modern MCP compatibility + health
→ Activation Hub projection
→ semantic Capability Resolver cut-over
→ OmniRoute capability routing
→ unified observability/admin
→ retire isolated manager state
```

Do **not** start with a broad UI rewrite.

### Security and compliance priorities

| Priority | Control | Evidence |
|---|---|---|
| **P0** | Rotate credentials exposed in transcripts/logs | Old token invalid; rotation event recorded |
| **P0** | Remove raw vendor secrets from shared KV/audit/graph | Canary-secret tests prove non-appearance |
| **P0** | Fail closed on missing/expired/revoked/mismatched credentials | Automated negative test suite |
| **P0** | Tenant/workspace scope from One Auth principal on every resolution | Cross-tenant deny matrix |
| **P0** | Durable audit ledger for proxy/policy/approval/consequential calls | D1 event + correlation ID per invocation |
| **P0** | Redact headers, cookies, tokens, provider errors | Secret-canary tests show zero leakage |
| **P0** | Proxy targets restricted to approved registry entries | Arbitrary URL/SSRF tests fail |
| **P0** | Backplane routes protected; writes use CapabilityIntent/Govern | No provider-specific write path in Agent runtime |
| **P0** | Idempotency for consequential retries | Duplicate retry → one external effect |
| **P0** | Perplexity Web classified host-session/experimental | Not a mandatory production route; official fallback configured |
| **P1** | Short-lived machine identity for vault access | Static bootstrap reduced; renewal tested |
| **P1** | Dual-phase credential rotation | New canary passes before old revoked |
| **P1** | Workload identity/mTLS for host runtimes | Identity in audit; unauthorised denied |
| **P1** | Deny-by-default capability/policy profiles for writes | Unknown capability cannot execute |
| **P1** | Rate limits, budgets, circuit breakers | Provider failure cannot cascade |
| **P1** | Audit integrity monitoring + independent export | Audit-write failures alert; cold export verified |
| **P1** | Canary deploy + version affinity + tested rollback | Smoke suite + rollback exercise |
| **P1** | DLQ and reconciliation backlog alerts | Forced failure reaches DLQ; idempotent replay |
| **P2** | Residency/retention per object class | Tenant policy → storage config |
| **P2** | Tamper-evident audit checkpointing | Hash-chain/signed checkpoint verification |
| **P2** | Plugin/Skill publisher trust and signing | Unsigned packages classified/blocked |
| **P2** | Continuous capability/model evaluation | Route eligibility tied to evaluated abilities |
| **P2** | Formal compliance evidence exports | Reconstruct principal→decision→execution→reconciliation |

## Final architecture decision

> **The Connected Ecosystem is the substrate; the managers are control functions over it. Platform Manager is the unified projection of platform state. Configuration Manager versions desired state. Integration Manager manages external and host-connected bindings. Activation Hub produces the minimal runtime projection needed by the current principal and Work. Capability Manager provides one semantic graph over Skills, Tools, MCPs, connectors, APIs, Agents, Workflows and permissions. MCP Pool is the protocol/access backplane, not the business-programming surface. Knowledge and Memory contribute governed context to the same ecosystem without becoming truth stores. Automation and Pipelines react to the same event and capability fabric. Governance controls consequential actions. Observability consumes the same event/trace lineage. Administration is a permission-aware projection over those functions, not another authority. One Auth establishes principal authority; Spine Fabric owns operational truth; Spine Tools expose IW-native capabilities; Twin coordinates the Agent Fleet; Agents use Skills, Workflows and Code Mode; OmniRoute automatically supplies capability-suitable model compute; Capability Resolver independently selects execution bindings; Govern and Execution Engine authorize and execute; Observe and Reconcile prove the effect back into Spine.**
