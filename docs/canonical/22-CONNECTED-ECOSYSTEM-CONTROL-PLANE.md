# Connected Ecosystem Control Plane: Actionable Architecture and Implementation Plan

**Status:** Canonical implementation plan for `21-CONNECTED-ECOSYSTEM-FABRIC.md`
**Authority:** Founder Canon and canonical contracts in `docs/canonical/`
**Date:** 2026-09-19

## Executive summary and assumptions

The central architectural recommendation is to **stop treating Platform Manager, Configuration Manager, Integration Manager, Activation Hub, Capability Manager, MCP Pool, AI Models/OmniRoute, Knowledge, Memory, Automation, Pipelines, Governance, Observability, and Administration as independent product silos**. They should be **control functions over one logical Connected Ecosystem Fabric**.

That conclusion is consistent with the architecture already established in the internal canon: One Auth supplies principal authority; the Connected Ecosystem contains connections, MCPs, tools, Skills, Agents, Plugins, Workflows and Automations; Capability Fabric provides semantic execution abstraction; Govern and Hermes control consequential execution; Spine owns operational truth; Memory owns continuity; Storage owns physical persistence; and Spine Tools expose first-party governed capabilities. The internal Perplexity architecture further establishes that Perplexity MCP can discover and compose this ecosystem, but must not become the owner of identity, credentials, business truth, policy, memory authority or execution; `iw-spine` remains the governed capability gateway.

The architectural unit should therefore be:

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
                                             Hermes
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

The important consequence is that **"single fabric" does not mean "single database" or "single service"**. It means one semantic identity model, one graph of objects and relationships, one lifecycle model, one event vocabulary, one principal model, one capability abstraction and one runtime projection model. The internal canon already calls for "one logical catalogue, many authoritative registries"; the implementation below preserves that principle.

Seven hard invariants:

| Invariant | Architectural consequence |
|---|---|
| **One ecosystem identity per logical object** | Managers cannot create their own incompatible connector/Skill/Agent identities. |
| **One semantic capability namespace** | Agents and Skills request `crm.account.read`, not Salesforce/GitHub/MCP topology. |
| **One principal boundary** | One Auth supplies tenant/workspace/user/role authority everywhere. |
| **Credentials are references, never graph values** | Agents, Twin, Skills, Plugins and clients never receive vendor secrets. |
| **Persist broadly; activate narrowly** | Being discovered/installed/connected does not mean appearing in every runtime. |
| **Twin/Agents do not choose providers** | Capability Resolver chooses execution binding; OmniRoute separately chooses model compute. |
| **Execution is not completion** | Govern → Hermes → provider → Observe → Reconcile → Spine is the consequential-action lifecycle. |

### Assumptions

The following are treated as architectural assumptions rather than independently verified repository facts: `iw-spine` remains the single public governed capability gateway; the existing `/mcp/{server-id}` gateway continues to project the HTTP subset of `mcp-global.json`; stdio/self/disabled/deprecated entries remain excluded from that proxy; vendor credential placeholders are currently resolved server-side; `MCP_CACHE` is presently used for hot proxy telemetry; and the Perplexity Web OmniRoute connection remains a browser-session-backed Customer Zero route. These assumptions follow the current state supplied in this conversation.

I also assume One Auth can issue or validate a principal containing at least `tenant_id`, `workspace_id`, `subject_id`, roles/scopes and session/workload identity; the current platform remains predominantly Cloudflare Workers-based; and no requirement exists to migrate every existing registry into one physical store before the new control plane can operate.

One time-sensitive correction is important for MCP implementation in September 2026: MCP `2026-07-28` has retired the `initialize`/`initialized` handshake and protocol-level sessions for modern clients, added `server/discover`, and requires self-describing requests; official SDKs can still support older handshake-era clients concurrently. A production gateway should therefore support **modern discovery first and legacy `initialize` compatibility**, rather than designing new infrastructure exclusively around the March 2025 handshake.

## Unified fabric and capability graph

### Canonical graph model

Do **not** make `Integration Manager.connector`, `Activation Hub.connector`, `MCP Pool.server` and `Capability Manager.provider` separate identities for the same GitHub connection.

Use a small, stable graph core with typed extensions.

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

The recommended core identity is:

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

This gives every control function the same object to operate upon without forcing all object-specific properties into one giant table.

### Key entities and attributes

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

The graph relationships should be a controlled vocabulary rather than unconstrained labels:

```text
PROVIDES
IMPLEMENTS
REQUIRES
PACKAGES
BINDS_TO
AUTHORIZED_BY
AVAILABLE_TO
DELEGATES_TO
TRIGGERS
READS
WRITES
PERSISTS_IN
ROUTES_TO
PROJECTS_AS
DERIVED_FROM
SUPERSEDES
```

The core semantic distinction should remain the one already present in the internal architecture: Capability = WHAT, Skill = HOW, MCP = ACCESS, Plugin = PACKAGING, Agent = WHO, Workflow = SEQUENCE, Automation = WHEN, One Auth = WHO MAY, Memory = WHAT CARRIES FORWARD, Storage = WHERE and Spine = WHAT IS TRUE.

### Lifecycle needs multiple independent dimensions

A single `status` field will become unusable. A connection can be healthy but dormant; a Skill can be installed but blocked by a missing capability; an MCP can be authenticated but quarantined.

Use independent state dimensions:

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

Every transition should carry `event_id`, `tenant_id`, `actor`, `resource_id`, old/new state, reason, correlation/causation IDs and config revision.

### Deduplication must preserve alternatives

Deduplication should operate at several levels:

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

Thus Salesforce, HubSpot and Attio implementations of `crm.account.read` are alternatives, not objects to merge destructively. This follows the internal Connected Ecosystem principle that multiple execution sources should converge on semantic capability identity without losing legitimate provider bindings.

### Provenance should be first-class

For each discovered object retain:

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

That gives Configuration Manager, Capability Manager and Administration a deterministic answer to "why does this exist?" and allows rediscovery to update freshness rather than create duplicates.

The graph should store only credential **references** such as `credential_ref`, lease metadata and required variable names. Cloudflare explicitly recommends secrets rather than Wrangler `vars` for API keys/tokens, and Workers can declare required secrets so deployments fail when required secret bindings are absent.

## Control-plane contracts and event flows

The managers should be **logical API/function boundaries**, not necessarily individually deployed microservices. In the first implementation they can live inside one control-plane Worker/package while sharing the same graph, event envelope and policy libraries.

The decisive anti-pattern is:

```text
Platform Manager DB
Config Manager DB
Integration Manager DB
Activation Hub DB
Capability Manager DB
MCP Registry DB
Agent Registry DB
Workflow Registry DB
```

with duplicated identities and asynchronous guesses about each other.

Prefer:

```text
                         Control Plane
                              │
     ┌─────────────── shared ecosystem APIs ───────────────┐
     │                         │                           │
 configuration             binding                     activation
  functions               functions                    functions
     │                         │                           │
     └────────────────── Connected Fabric ────────────────┘
                              │
             relational state + event backbone
```

### Responsibility and API map

| Control function | Owns | Does **not** own | Suggested internal API surface | Principal events |
|---|---|---|---|---|
| **Platform Manager** | Unified tenant/platform read model, readiness, entitlement-composed platform state | Separate resource truth | `GET /control/ecosystem`, `/readiness`, `/health`, `/platform-state` | consumes all; emits `platform.readiness.changed` |
| **Configuration Manager** | Desired-state revisions and effective config | Connection credentials/runtime state | `GET/POST /control/configs`, `/configs/effective`, `/configs/{scope}/revisions`, `/publish` | `config.revision.published`, `config.rollback.requested` |
| **Integration Manager** | Discovery, external bindings, OAuth/auth refs, sync, health, resync, revocation | Semantic business meaning | `/integrations/discover`, `/bindings`, `/bindings/{id}/auth`, `/resync`, `/health` | `resource.discovered`, `binding.authenticated`, `binding.health.changed`, `binding.revoked` |
| **Activation Hub** | Runtime readiness and minimal active projection | Capability ontology or credentials | `/activation/plan`, `/activation/apply`, `/runtime/{work_id}`, `/deactivate` | `activation.planned`, `activation.applied`, `activation.expired` |
| **Capability Manager** | Semantic capability graph and resolution candidates | Raw secret resolution | `/capabilities/search`, `/describe`, `/bindings`, `/resolve` | `capability.mapped`, `capability.binding.changed` |
| **MCP Pool** | MCP discovery/compatibility/proxy/invocation/health | Business authorization or capability semantics | `/mcp`, `/mcp/{server-id}`, internal discovery/health surfaces | `mcp.discovered`, `mcp.call.started/completed/failed` |
| **OmniRoute** | Cognitive capability matching and model/provider routing | Agent/Twin identity; external actions | `/intelligence/route`, `/routes/explain`, `/providers/health` | `model.route.selected`, `model.fallback`, `model.call.completed` |
| **Knowledge** | Index/search/context capabilities | Canonical business truth | Capability endpoints and indexing pipelines | `knowledge.indexed`, `knowledge.stale` |
| **Memory** | Continuity, recall, promotion | Provider topology; business truth | `memory.search`, `memory.submit`, `memory.promote` | `memory.promoted`, `memory.expired` |
| **Automation** | Trigger/condition/target execution | Business logic that belongs in Skills/Workflows | `/automations`, `/trigger`, `/runs` | `automation.triggered`, `automation.run.*` |
| **Pipelines** | Load/normalize/map/validate/enrich/sync/index/publish | Business decision authority | `/pipelines`, `/runs`, `/checkpoints` | `pipeline.run.*`, `entity.normalized` |
| **Governance** | Policy decisions, approvals, risk, compliance evidence | Provider execution | `/policy/evaluate`, `/approvals`, `/decisions` | `policy.decision`, `approval.*` |
| **Observability** | Logs/metrics/traces/usage/health projections | Operational source of truth | `/observability/*`, internal telemetry exporters | consumes all operational events |
| **Administration** | Permission-aware management projection | A second control plane | UI/API façade over One Auth + control functions | administrative actions produce normal audited events |

The API namespaces are contracts, not an instruction to deploy fourteen services.

### Event envelope

Every event emitted by these functions should use the same envelope:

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

If Cloudflare Queues are used for asynchronous projection, consumers must be idempotent because queue delivery should be treated as at-least-once; event IDs and write idempotency keys should therefore be enforced at the durable store.

### Discovery to persist to activation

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

    H->>IM: Discover MCP / Connector / Plugin / Skill / Agent / Workflow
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

The most important property of this flow is that discovery does **not** immediately put every object into the Twin or every Agent's context. Discovery persists knowledge; Activation Hub creates a Work-specific projection. This implements the internal rule "persist broadly, load only what is needed."

For MCP specifically, modern `2026-07-28` servers can expose capabilities via `server/discover`; list responses also provide cache hints, and the protocol is stateless at its core, which makes registry discovery and horizontal proxying simpler than the older session-bound design.

### Runtime activation to resolution to reconciliation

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
    participant H as Hermes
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
        CR->>H: Execute authorized intent
        H->>MP: Invoke chosen MCP / connector / Spine Tool
        MP->>P: Inject provider credential server-side
        P-->>MP: Provider result
        MP-->>H: Invocation result + evidence metadata
        H->>R: Observe intended effect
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

This preserves the Twin/Agent law reached earlier: the Twin remains the user's coordinator; Agents are delegated responsibilities; Agent and Twin identities are not model identities; model routing occurs automatically through OmniRoute; and external actions resolve separately through the Capability Fabric.

## Security, integration and credential boundaries

### Credential architecture

The credential path should be:

```text
Agent / Twin / Skill / Client
          │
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
                  outbound request
                        │
                        ▼
                     vendor
```

Cloudflare Workers secrets are encrypted bindings intended for API keys and tokens, and Cloudflare explicitly says not to put sensitive values in ordinary Wrangler variables. Required-secret declarations can also make deployment fail before production if a required binding is absent.

For the vault side, favour short-lived machine identity over static bootstrap credentials wherever possible. Infisical documents cloud/machine identity exchanges that return short-lived access tokens, while HashiCorp Vault uses leases, TTLs, renewal and revocation for dynamic credentials.

### Change the current cache rule

The reported current resolver:

```text
Worker secret
   ↓
KV cache ~5 min
   ↓
Infisical fallback
```

is operationally reasonable only if **raw vendor credentials are not placed in the shared `MCP_CACHE` namespace**.

Workers KV is deliberately eventually consistent and optimised for read-heavy/cache workloads; changes can remain stale in other locations for 60 seconds or more, and Cloudflare explicitly advises against KV where atomic read/write transactions or strong consistency are required.

Recommended progression:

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

If a secret needs coordinated mutable state, Durable Objects provide per-object transactional, strongly consistent storage and are a much better coordination primitive than KV, though the ideal remains to avoid persistently caching secret material at all.

### Fail closed

The credential and binding resolver should deny execution when any of these are true:

```text
credential reference missing
required ${VAR} unresolved
vault unavailable AND no valid permitted lease/cache exists
credential expired
credential revoked
tenant mismatch
workspace mismatch
requested scope not granted
binding disabled/quarantined
provider redirect leaves approved origin
policy decision missing
audit precondition fails for high-risk action
```

There must never be a fallback such as:

```text
Tenant credential missing
        ↓
use global/provider credential
```

unless the binding is explicitly defined as an IW-managed global service with a policy authorising that usage.

Vault provides a useful standard for security-critical audit semantics: when audit devices are enabled and it cannot persist an audit record to at least one device, Vault refuses the associated request; HashiCorp also recommends multiple audit devices. For IntegrateWise, apply that strict behaviour to P0/high-risk writes and approvals, while allowing explicitly classified low-risk reads to follow a documented degraded-mode policy if necessary.

### Tenant and workload isolation

Do not infer trust from being "inside Cloudflare", "behind ngrok", "local" or "inside the mesh". NIST's Zero Trust Architecture explicitly rejects implicit trust based on network location or asset ownership and calls for authentication and authorization before access to resources.

Every binding, activation plan, memory object, config revision, audit event and capability resolution should therefore carry tenant scope derived from the verified One Auth principal—not from a user-controlled request field.

For non-Workers host runtimes or Kubernetes-based services, workload identity and mTLS are useful defence-in-depth. SPIFFE SVIDs provide workload identities and short-lived X.509 material that can establish mTLS channels; Istio similarly separates workload identity/mTLS from fine-grained authorization and recommends strict mTLS plus authorization policy rather than assuming mTLS alone grants access.

### Hot telemetry versus durable audit

The reported `mcp:proxy:*` records in `MCP_CACHE` are valuable **hot operational telemetry**, but KV should not be the authoritative audit ledger because of its eventual-consistency semantics.

Use:

```text
MCP_CACHE / KV
=
recent health
fast status projection
dedupe hints
temporary read-optimised summaries

D1 durable audit
=
authoritative proxy/action event rows

R2 archive
=
periodic audit exports / large evidence blobs
```

Recommended durable audit row:

```text
event_id
occurred_at
tenant_id
workspace_id
principal_id
workload_id
work_id

resource_id
binding_id
server_id
capability_id
mcp_method
tool_name

policy_decision_id
approval_id
credential_ref_id       # NOT secret
credential_source       # e.g. worker/infisical/vault
credential_version      # safe logical version only

status
error_class
latency_ms
upstream_status
missing_variable_names  # never values

correlation_id
causation_id
trace_id
request_hash
response_metadata_hash
```

D1 is a durable relational fit for this kind of Worker-native ledger, but a single D1 database is single-threaded and limited to 10 GB on paid plans, so audit volume should be partitioned appropriately—by tenant, time range or another predictable strategy—rather than building one unlimited global audit database.

For stronger tamper evidence, add an application-level hash chain or signed periodic checkpoints and export immutable snapshots to a separate security destination; do not claim mutable SQL itself is an immutable compliance ledger.

### Host-connected versus host-controlled

| Property | Host-connected | Host-controlled | IW-native |
|---|---|---|---|
| Runtime owner | Customer/host | IntegrateWise | IntegrateWise |
| Vendor credential owner | Usually customer/host | IW-managed tenant binding | None or internal service identity |
| Examples | Customer MCP, internal API, n8n, host Agent | Salesforce connector, managed GitHub MCP | Spine Tools |
| Integration Manager stores | Endpoint/runtime identity, auth reference, scopes/capabilities, health | OAuth/vault ref, provider account, scopes, health | Native registration/policy |
| Capability layer | Same semantic capability graph | Same | Same |
| Governance | Same | Same | Same |
| Reconciliation | Same | Same | Same |
| Client sees secret? | No | No | No |

The important invariant is:

> **Ownership changes where execution and credential custody live; it does not change the semantic capability, governance, audit or reconciliation contract.**

### MCP proxy rules

The existing `/mcp/{server-id}` mechanism is appropriate as **backplane infrastructure**, subject to these rules:

1. Route only to registry-approved HTTP upstreams; never accept an arbitrary target URL from the caller.
2. Continue excluding self, disabled, deprecated and stdio entries.
3. Keep `/mcp`, `/mcp/discover`, `/mcp/tools`, `/mcp/connector/*` and future reserved namespaces outside the dynamic ID space.
4. Authenticate before exposing sensitive server existence where required; an authenticated unknown ID may return `404`.
5. Resolve `${VAR}` / `${env:VAR}` only inside the trusted gateway and inject the resulting credential into the upstream request.
6. Strip provider authorization headers and sensitive headers from upstream responses, logs and exception bodies.
7. Revalidate redirect destinations rather than automatically forwarding credentials across origins.
8. Apply request-size limits, timeouts, rate limits and per-binding concurrency budgets.
9. Correlate every request with tenant/principal/Work/trace/audit IDs.
10. Enforce modern MCP header/body consistency and maintain handshake-era compatibility while clients transition. MCP `2026-07-28` moved method/tool information into routable HTTP headers and removed protocol session dependence for modern requests.
11. Keep normal Agent/Skill business logic on semantic capabilities; direct `/mcp/github`-style addressing is compatibility/backplane plumbing.
12. Never return the resolved vendor credential to an MCP client.

Where the Perplexity MCP tunnel remains exposed through ngrok, ngrok should remain transport—not identity or policy authority. ngrok Traffic Policy can add edge controls such as mTLS, OAuth/OIDC/JWT validation, IP controls, rate limits and WAF rules, but One Auth/Capability Governance should remain the application authority.

### Rotation

For credentials supporting overlap, use dual-phase rotation:

```text
mint NEW
  ↓
publish credential version N+1
  ↓
canary provider calls
  ↓
switch active reference
  ↓
observe
  ↓
revoke OLD
```

Infisical explicitly supports dual-phase rotations for several credential classes, maintaining overlapping credentials during rotation; Vault leases can be revoked to invalidate the underlying secret.

Any credentials that have appeared in terminal/chat transcripts should be considered P0 rotation work.

## Storage, operations and observability

### Recommended storage mapping

The Connected Ecosystem is one logical fabric, but it should use the storage primitive appropriate to each data class.

| Data class | Recommended store | Strengths | Constraints / cons | Recommendation |
|---|---|---|---|---|
| **Ecosystem resource graph, bindings, config/provenance** | **D1 initially**; Neon/Postgres optional as complexity grows | Worker-native SQL; transactions; PITR; D1 read replicas with Sessions can provide sequential consistency | 10 GB/database paid; individual DB single-threaded | Keep current control plane simple with indexed D1 and tenant/global partitioning; graduate graph-heavy workloads to Postgres only when justified. |
| **Complex cross-tenant catalogue/analytics or relational graph requiring richer Postgres ecosystem** | **Neon/Postgres** | Postgres ecosystem, branching, pooled/serverless access, pgvector available | Additional control-plane dependency and connection/data-location decisions | Optional authoritative/shared catalogue if D1 query/concurrency patterns become limiting; not required for first migration. Neon supports isolated branching workflows and pgvector integration. |
| **Compiled effective config, route tables, hot health projection** | **KV** | Global low-latency, read-heavy caching | Eventual consistency; stale values; unsuitable for atomic coordination | Projection/cache only; never sole authority. |
| **Activation lock/state, per-Work coordination, idempotency coordinator** | **Durable Objects** | Globally addressable entity; private transactional strongly consistent storage; alarms | Single object serialises its workload; not bulk analytical store | Excellent for `workspace_id`, `work_id` or binding-scoped runtime coordination. |
| **Audit ledger** | **D1**, partitioned | SQL querying, durable Worker-native persistence | Same per-DB throughput/size constraints | Authoritative audit rows; archive older partitions. |
| **Evidence, raw documents, manifest snapshots, cold audit exports** | **R2** | Large object storage; strongly consistent direct read/write/delete/list semantics | Not relational/query engine | Blob/evidence authority with metadata indexed elsewhere. |
| **Knowledge embeddings** | **Vectorize or pgvector** | Semantic retrieval and metadata filtering / relational combination | Requires careful tenant filtering and freshness lifecycle | Store vectors, never make vector result canonical truth. Cloudflare Vectorize supports metadata filtering; Neon can use pgvector. |
| **Memory** | **D1/Postgres metadata + R2 bodies + vector index** | Separates semantic memory object from storage implementation | More than one physical store | Memory Fabric owns promotion/retention semantics; graph stores refs, not duplicated blobs. |
| **Credentials** | **Workers Secrets/Secrets Store + Infisical/Vault** | Dedicated secret management/short-lived identity | Requires resolver and rotation lifecycle | Never KV/D1 ecosystem values. |
| **High-cardinality operational usage** | **Analytics Engine + logs/traces** | Designed for analytical/high-cardinality telemetry | Not canonical business truth | Per-tenant/tool/model usage, latency and cost projections. |

D1 read replication became globally usable through its Sessions API; Sessions carry bookmarks and provide sequential consistency, including read-your-own-writes behaviour within the logical session. Use that when Activation Hub or Platform Manager reads immediately after a configuration or graph update.

Workers version deployments do **not** version the state in D1, KV, R2 or Durable Objects, so application deployment rollback and data-schema rollback must be designed separately. That argues strongly for backward-compatible expand/contract migrations during the unified-control-plane transition.

### Workspace onboarding

Activation Hub should coordinate onboarding as one readiness state machine:

```text
One Auth identity established
        ↓
tenant/workspace created
        ↓
configuration profile resolved
        ↓
existing host ecosystem discovered
        ↓
Integration Manager establishes bindings
        ↓
initial sync / Pipelines
        ↓
normalize + dedupe + capability map
        ↓
Spine hydration
        ↓
Knowledge indexing
        ↓
Memory bootstrap
        ↓
Agent/Skill/Workflow readiness evaluation
        ↓
health verification
        ↓
READY | PARTIAL | BLOCKED
```

Crucially, onboarding should not mean "enable every connector in every Agent". It establishes what is **eligible**.

### Perplexity Web resync

The browser-session-backed `perplexity-web` OmniRoute provider should be treated as a separate host-session binding from official Perplexity API providers. Perplexity's current API terms explicitly say the API services are distinct from Enterprise Pro and the Perplexity website, so a website-session integration should not be assumed to carry the same stability or contractual interface as the official API.

The safe resync flow should be:

```text
daemon Vault
   ↓
read current browser-session material inside process
   ↓
validate required material exists
   ↓
write directly into OmniRoute encrypted provider store
   ↓
no stdout / no temp plaintext
   ↓
probe auto route
   ↓
probe one named route
   ↓
healthy → activate
failed  → degraded → OmniRoute fallback
```

Proposed CLI once `scripts/pplx-web-resync.mjs` lands:

```bash
node scripts/pplx-web-resync.mjs \
  --profile work \
  --connection d5b29620 \
  --verify \
  --json
```

The only permissible diagnostic output should look like:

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

No cookie values, session-token prefixes or `cf_clearance` fragments should ever be emitted.

### Health model

Use graduated health instead of a binary ping:

```text
L0  endpoint reachable
L1  protocol-compatible
L2  authenticated discovery/list
L3  expected capability present
L4  harmless read works
L5  reconciled canary operation works   # only where safe
```

For MCP, the modern L1/L2 path should prefer `server/discover` and `tools/list`; legacy `initialize` remains a compatibility test. Modern MCP's stateless lifecycle specifically supports discovery without establishing a persistent protocol session.

### Observability contract

Every control-plane and runtime operation should carry one trace/correlation lineage:

```text
user request
 → Twin
 → delegated Agent
 → OmniRoute call
 → CapabilityIntent
 → resolver
 → policy decision
 → Hermes
 → MCP/connector call
 → provider
 → reconciliation
 → Spine update
```

MCP `2026-07-28` formally documents W3C Trace Context propagation conventions in `_meta`, making end-to-end OpenTelemetry correlation through MCP gateways a natural fit. Cloudflare Workers now provides logs, metrics and distributed tracing, including automatic spans for fetches, bindings and RPC, with OpenTelemetry-compatible export.

Track at least:

| Domain | Key signals |
|---|---|
| Discovery | resources discovered, duplicate ratio, normalisation failures, provenance age |
| Integration | auth success/failure, expiry horizon, sync lag, provider error rate, health changes |
| Activation | planning latency, active projection size, blocked reason, stale config revision |
| Capability | resolution success, no-binding, denied, fallback-binding frequency |
| MCP | calls by server/method/tool, p50/p95/p99 latency, HTTP/JSON-RPC errors, discovery age |
| Credentials | resolver source, cache hits, vault errors, expired/revoked refs, **never secret values** |
| Governance | allow/deny/approval-required rates, approval latency |
| Reconcile | confirmation rate, reconciliation lag, provider-accepted-but-unconfirmed count |
| OmniRoute | provider/model route, fallback rate, context/token use, latency, error and cost |
| Automation | trigger counts, retries, idempotent duplicates, DLQ depth |
| Pipeline | checkpoint age, rejected records, normalisation failures, indexing lag |
| User experience | Work-to-first-useful-response, approval-to-confirmed-outcome |

Use Cloudflare Queues DLQs for exhausted asynchronous processing and alert when the DLQ grows; Cloudflare supports configurable retries and dead-letter queues.

### Cost controls

Cost should be a policy dimension rather than a separate after-the-fact dashboard.

At the model layer:

```text
required abilities
+ latency class
+ privacy class
+ context requirement
+ tenant budget
+ Work budget
        ↓
eligible models
        ↓
lowest-cost route satisfying requirements
        ↓
primary → standby → fallback
```

At the ecosystem layer, cache stable MCP `tools/list`/discovery projections according to server-provided cache hints where safe; current MCP list results can advertise `ttlMs` and `cacheScope`.

At the database layer, index D1 queries and monitor rows read/written because D1 billing is based on row operations plus storage rather than provisioned compute time.

## OmniRoute and administration UX

### Capability-first model routing

Model selection should use the same semantic philosophy as capability resolution.

The Twin or Agent should issue:

```json
{
  "intent": "cognitive",
  "task_class": "orchestrate",
  "requirements": {
    "reasoning": "high",
    "long_context": true,
    "delegation": true,
    "structured_output": true,
    "tool_reasoning": true,
    "coding": false,
    "vision": false
  },
  "constraints": {
    "privacy": "tenant-policy",
    "latency_class": "interactive",
    "budget_class": "standard"
  }
}
```

It should **not** issue:

```json
{
  "model": "some-vendor-specific-model"
}
```

unless an authorised admin/debug experiment explicitly pins a model.

The routing algorithm should be:

```text
CognitiveIntent
      ↓
hard capability filter
      ↓
tenant/provider policy filter
      ↓
health/availability filter
      ↓
context-window feasibility
      ↓
privacy/residency filter
      ↓
budget filter
      ↓
rank eligible candidates
      ↓
PRIMARY
      │ failure / unavailable / insufficient
      ▼
STANDBY EQUIVALENT
      │
      ▼
ALTERNATE / LOWER-COST / FREE
      │
      ▼
LAST-KNOWN-GOOD
      │
      ▼
LOCAL / OFFLINE where permitted
```

The same Agent may use different models for different delegated tasks; model identity must not become Agent identity or Twin identity.

### Route policy should be configuration, not code

Configuration Manager should version policy such as:

```yaml
model_routing:
  default_strategy: capability_first

  policies:
    twin_orchestration:
      requires:
        long_context: true
        orchestration: true
        delegation: true
      primary_pool:
        - class: frontier-orchestrator
      standby_pool:
        - class: long-context-generalist
      max_cost_per_call: tenant-policy
      fallback:
        allow_local: true

    coding:
      requires:
        coding: strong
        structured_output: true

    research:
      requires:
        research: true
        citations: true
        long_context: preferred
```

Individual model names belong in the provider catalogue/compiled route projection, not in Agent manifests.

### Admin placement

The normal Workbench should expose:

```text
Work
Intent
Evidence
Proposal
Approval
Outcome
```

not:

```text
GPT / Claude / Gemini / Kimi / Grok selector
MCP server selector
Salesforce vs HubSpot execution selector
```

Model controls belong under **Platform / Administration**, permission-aware:

```text
Platform
  Connected Ecosystem
  Integrations
  Capabilities
  AI Routing
  Health
  Usage / Cost
  Governance

Administration
  provider allow/deny
  model capability declarations
  route policies
  budget limits
  benchmark/evaluation results
  experimental pins
  tenant overrides
```

Administration remains a projection over One Auth, Configuration Manager, Integration Manager, Capability Manager, OmniRoute and Observability—not another authoritative manager.

The same principle applies to Knowledge, Memory, Automation and Pipelines: their configuration and health may be administered centrally, but their runtime functionality remains embedded in the Work/context that needs them.

## Migration, probes and rollback

### Migration from isolated managers

The safest transition is **contract-first, shadow-write, compare, canary, then cut over**.

**Freeze the canonical IDs and schemas first.** Define `ecosystem_resource`, `resource_edge`, `binding`, `capability`, `provenance`, `credential_binding`, lifecycle enums, event envelope and versioning rules. Managers stop inventing new IDs after this point.

**Build the unified read/write library next.** All current registries should gain adapters to and from the canonical representation. Do not move physical stores yet.

**Backfill resources with provenance.** Import existing MCP definitions, connectors, Skills, Agents, Plugins, Workflows, Automations, Spine Tools, model providers and host connections. Preserve old IDs as aliases.

**Run semantic dedupe.** Separate true duplicates from alternate bindings. No record should be deleted merely because two tools map to one capability.

**Shadow-write mutations.** Existing manager paths remain production authority, but every create/update/auth/health/config action also writes the new fabric/event contract.

**Build comparison jobs.** For each tenant compare old registry results with the unified projection: enabled connectors, scopes, MCP routes, Agent availability, Skills, capability mappings and health.

**Move Platform Manager to the new read projection.** It should be the first consumer because it is primarily an aggregate/read model.

**Move Integration Manager mutations.** Make binding lifecycle canonical in the fabric while preserving old read APIs as compatibility projections.

**Move Configuration Manager to revisioned desired state.** Compile existing config into effective projections rather than allowing runtime modules to independently interpret files.

**Introduce Activation Hub.** Initially run it in explain/shadow mode:

```text
current runtime surface
vs
proposed active runtime projection
```

No change to execution until parity is demonstrated.

**Switch Capability Resolver.** Agents/Skills should request semantic capabilities; provider/server selection moves behind the resolver.

**Modernise MCP Pool.** Support MCP `2026-07-28` discovery/stateless calls plus legacy handshake clients; retain the current direct routes only as backplane compatibility. Official SDKs are explicitly designed to serve both eras during migration.

**Move OmniRoute to capability-first CognitiveIntent.** Remove hard-coded model choices from Twin and Agent configuration.

**Cut over tenant by tenant with feature flags.** Keep a fast `legacy_control_plane=true` rollback switch until the unified path proves stable.

### MCP production probes

Because the modern MCP protocol changed in July 2026, use **both modern and legacy checks**.

Modern discovery:

```bash
curl -sS \
  -X POST "https://mcp.spineworkspace.com/mcp" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: server/discover" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "server/discover",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "iw-prod-probe",
          "version": "1.0.0"
        }
      }
    }
  }'
```

That request shape follows the current MCP stateless-lifecycle examples.

Modern `tools/list`:

```bash
curl -sS \
  -X POST "https://mcp.spineworkspace.com/mcp" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/list" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/list",
    "params": {
      "_meta": {
        "io.modelcontextprotocol/protocolVersion": "2026-07-28",
        "io.modelcontextprotocol/clientCapabilities": {},
        "io.modelcontextprotocol/clientInfo": {
          "name": "iw-prod-probe",
          "version": "1.0.0"
        }
      }
    }
  }'
```

Legacy compatibility check:

```bash
curl -sS \
  -X POST "https://mcp.spineworkspace.com/mcp" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "initialize",
    "params": {
      "protocolVersion": "2025-11-25",
      "capabilities": {},
      "clientInfo": {
        "name": "iw-legacy-probe",
        "version": "1.0.0"
      }
    }
  }'
```

Handshake-era versions through `2025-11-25` use `initialize`; modern clients should first probe `server/discover`.

Proxy-specific checks:

```bash
# Known authenticated upstream: must reach only the registry binding.
curl -i \
  -X POST "https://mcp.spineworkspace.com/mcp/github" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -H "MCP-Protocol-Version: 2026-07-28" \
  -H "Mcp-Method: tools/list" \
  --data @probe-tools-list.json

# Unknown server: authenticated request should be 404.
curl -i \
  -X POST "https://mcp.spineworkspace.com/mcp/does-not-exist" \
  -H "Authorization: Bearer $MCP_TUNNEL_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'

# No auth: must fail before vendor invocation.
curl -i \
  -X POST "https://mcp.spineworkspace.com/mcp/github" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Additional required automated assertions:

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
upstream error                → credential not present in response/log
write retry                   → same idempotency key
```

### Deployment canary

For the Cloudflare gateway, prefer version upload + gradual deployment rather than an immediate 100% `wrangler deploy`. Cloudflare supports uploading an undeployed version with `wrangler versions upload`, then splitting traffic between two versions using `wrangler versions deploy`; it also supports version affinity and rollback.

Example:

```bash
# Build a version without putting it on normal traffic.
env -u CLOUDFLARE_API_TOKEN npx wrangler versions upload

# Create a controlled split using the resulting version IDs/tags.
env -u CLOUDFLARE_API_TOKEN npx wrangler versions deploy
```

A practical sequence is:

```text
0% + direct version probe
→ small internal/customer-zero cohort
→ low percentage
→ broader percentage
→ 100%
```

Use a stable tenant/workspace key for version affinity when evaluating a multi-request workflow, because otherwise successive requests can be routed to different Worker versions during a gradual deployment.

### Rollback plan

Code rollback:

```text
stop percentage increase
→ return previous Worker to 100%
→ mark new version quarantined
```

Graph/config rollback:

```text
publish previous config revision
→ rebuild effective KV projections
→ expire new activation projections
```

Database rollback should normally be **forward-fix**, not destructive reverse migration:

```text
expand schema
→ dual read/write
→ canary
→ cut over
→ only later remove old fields
```

This is particularly important because Workers deployment history does not roll back D1/KV/R2/DO state.

Credential rollback should never reactivate a known-compromised secret. Rotate again or move to a still-valid overlapping credential.

## Roadmap and priority security controls

### Prioritised implementation roadmap

The estimates below are architectural T-shirt sizes, not calendar promises. They assume an existing team familiar with the current Workers gateway and existing managers.

| Milestone | Primary owners | Effort | Deliverable | Acceptance criteria |
|---|---|---:|---|---|
| **Canonical fabric contract** | Platform Architecture + Data/Spine | **M** | Resource/edge/binding/provenance schemas, lifecycle enums, event envelope, ID/alias policy | All existing MCP/connector/Skill/Agent/Workflow types representable without losing current IDs; schema versioned; architecture review signed off |
| **Shared graph + projections** | Platform + Data | **L** | D1-backed ecosystem core, compiled KV projections, backfill adapters | Existing registries imported; no secret values; dedupe report generated; old/new inventory counts explainably reconcile |
| **Security and Integration convergence** | Integrations + IAM/Security | **L** | Integration Manager uses canonical bindings; vault refs; fail-closed resolver; durable audit | Wrong tenant/scope/revoked/missing secret all deny; no vendor credential in logs/KV graph; durable event exists for every proxy call |
| **MCP Pool modernisation** | MCP Runtime + Platform | **M/L** | Modern `2026-07-28` + legacy compatibility, health levels, proxy rules | `server/discover`, modern `tools/list`, legacy `initialize`, known/unknown/disabled/missing-credential probes all pass |
| **Activation Hub runtime projection** | Agent Runtime + Platform | **XL** | Work/principal-scoped active projection and readiness engine | Twin receives only relevant Agents/Skills/capabilities; inactive ecosystem resources stay out of prompt/tool surface; projection is reproducible from config revision |
| **Semantic capability cut-over** | Capability + Agent Runtime | **XL** | Agents/Skills use CapabilityIntent rather than server/provider IDs | Representative Sales/CS/Engineering flows run without provider-specific names in Agent/Skill code; alternate binding can be switched without Agent changes |
| **OmniRoute capability-first routing** | AI Platform | **L** | CognitiveIntent schema, capability catalogue, primary/standby/fallback policy | Twin/Agent code has no required model picker; route explanation records why model was selected; provider failure triggers compliant fallback |
| **Unified observability and reconciliation** | SRE + Spine | **L** | End-to-end trace/audit/reconcile views | One correlation ID traces Twin → Agent → model → capability → provider → reconciliation; unconfirmed external writes visibly remain unreconciled |
| **Administration projection** | Platform UI + IAM | **M/L** | Permission-aware control-plane UI over shared APIs | No separate Admin data model; unauthorised controls absent/denied; configuration changes generate normal audited revisions |
| **Legacy manager retirement** | Platform + all owners | **L** | Remove duplicate registries and old mutation paths | No production writes to old manager stores; compatibility APIs are read projections or deleted; rollback window formally closed |

### Immediate order

The highest-value sequence is:

```text
Canonical graph/event contract
        ↓
credential + tenant + durable-audit hardening
        ↓
shared ecosystem graph / shadow writes
        ↓
modern MCP compatibility + health
        ↓
Activation Hub projection
        ↓
semantic Capability Resolver cut-over
        ↓
OmniRoute capability routing
        ↓
unified observability/admin
        ↓
retire isolated manager state
```

Do **not** start with a broad UI rewrite. The Administration and Platform surfaces should be rebuilt after the shared contracts exist, otherwise the UI merely codifies today's isolated manager boundaries.

### Security and compliance priorities

| Priority | Control | Owner | Evidence / acceptance |
|---|---|---|---|
| **P0** | Rotate any credentials/tokens exposed in transcripts or logs | Security + Integration | Old token demonstrably invalid; rotation event recorded |
| **P0** | Remove raw vendor secrets from shared KV/audit/graph stores | Security + Platform | Repository/runtime scan; no secret value fields; tests inject canary secret and prove non-appearance |
| **P0** | Fail closed on missing/expired/revoked/mismatched credentials | Integration | Automated negative test suite |
| **P0** | Enforce tenant/workspace scope from One Auth principal on every binding/resolution | IAM + Capability | Cross-tenant test matrix returns deny |
| **P0** | Durable audit ledger for proxy, policy, approval and consequential calls | Platform + Security | Every test invocation has D1 audit event + correlation ID |
| **P0** | Redact request/response headers, cookies, bearer tokens and provider errors | MCP + SRE | Secret-canary tests show zero leakage |
| **P0** | Restrict MCP proxy targets to generated/approved registry entries | MCP Runtime | Arbitrary URL/SSRF tests fail |
| **P0** | Protect direct backplane routes; normal writes use CapabilityIntent/Govern | Capability + MCP | Agent runtime has no provider-specific write path |
| **P0** | Idempotency for consequential retries | Hermes + Integrations | Duplicate queued/retried request produces one external effect |
| **P0** | Explicitly classify Perplexity Web cookie provider as host-session/experimental | AI Platform + Legal/Security | Cannot become mandatory production route; official-provider fallback configured; Perplexity API/site separation documented |
| **P1** | Short-lived machine identity for Infisical/Vault where possible | Security | Static bootstrap credentials reduced; expiry/renewal tested |
| **P1** | Dual-phase credential rotation | Security + Integration | New credential canary passes before old credential revocation |
| **P1** | Workload identity/mTLS for host runtime/service-to-service links | Platform Security | Workload identity visible in audit; unauthorised workload denied |
| **P1** | Deny-by-default capability/policy profiles for writes | Governance | Unknown capability/binding cannot execute |
| **P1** | Rate limits, timeout/budget controls and circuit breakers | MCP + SRE | Provider failure cannot cascade across tenant/runtime |
| **P1** | Audit integrity monitoring and independent export | Security/SRE | Audit-write failures alert; external/cold export verified |
| **P1** | Canary deployment + version affinity + tested rollback | SRE | Version-specific smoke suite and rollback exercise complete |
| **P1** | DLQ and reconciliation backlog alerts | Automation/SRE | Forced failure reaches DLQ; alert fires; replay is idempotent |
| **P2** | Data residency and retention policies per ecosystem object class | Security/Compliance | Tenant policy maps to storage/retention configuration |
| **P2** | Tamper-evident audit checkpointing | Security | Hash-chain/signed checkpoint verification job passes |
| **P2** | Plugin/Skill publisher trust and signing | Ecosystem | Unsigned/untrusted packages visibly classified or blocked by policy |
| **P2** | Continuous capability and model evaluation | AI + Capability | Route eligibility tied to evaluated abilities rather than model labels |
| **P2** | Formal compliance evidence exports | Governance + Security | Evidence package reconstructs principal → decision → execution → reconciliation |

### Final architecture decision

The architecture is now frozen around this statement:

> **The Connected Ecosystem is the substrate; the managers are control functions over it. Platform Manager is the unified projection of platform state. Configuration Manager versions desired state. Integration Manager manages external and host-connected bindings. Activation Hub produces the minimal runtime projection needed by the current principal and Work. Capability Manager provides one semantic graph over Skills, Tools, MCPs, connectors, APIs, Agents, Workflows and permissions. MCP Pool is the protocol/access backplane, not the business-programming surface. Knowledge and Memory contribute governed context to the same ecosystem without becoming truth stores. Automation and Pipelines react to the same event and capability fabric. Governance controls consequential actions. Observability consumes the same event/trace lineage. Administration is a permission-aware projection over those functions, not another authority. One Auth establishes principal authority; Spine Fabric owns operational truth; Spine Tools expose IW-native capabilities; Twin coordinates the Agent Fleet; Agents use Skills, Workflows and Code Mode; OmniRoute automatically supplies capability-suitable model compute; Capability Resolver independently selects execution bindings; Govern and Hermes authorize and execute; Observe and Reconcile prove the effect back into Spine.**

This preserves the existing architecture rather than replacing it. It also preserves the agreed Perplexity boundary: Perplexity can remain the ecosystem discovery/composition intelligence, but identity, truth, policy, credentials, execution and reconciliation remain behind the governed IntegrateWise control plane.
